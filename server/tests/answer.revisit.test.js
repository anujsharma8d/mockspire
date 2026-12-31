const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../models/InterviewSession");
jest.mock("../models/InterviewQuestion");
jest.mock("../models/Answer");
jest.mock("../services/adaptiveInterviewService", () => ({
  evaluateAndGenerateFollowUp: jest.fn(),
  streamFollowUpQuestion: jest.fn(),
}));
jest.mock("../services/questionSelectionService", () => ({
  selectQuestionFromBank: jest.fn(),
  createFollowUpQuestion: jest.fn(),
  buildInterviewContext: jest.fn(),
}));

const InterviewSession = require("../models/InterviewSession");
const InterviewQuestion = require("../models/InterviewQuestion");
const Answer = require("../models/Answer");
const {
  evaluateAndGenerateFollowUp,
  streamFollowUpQuestion,
} = require("../services/adaptiveInterviewService");
const {
  createFollowUpQuestion,
  buildInterviewContext,
} = require("../services/questionSelectionService");
const app = require("../app");

const question = (id) => ({
  _id: id,
  question: `Question ${id}?`,
  difficulty: "Medium",
  category: "Technical",
});

describe("submitting an answer to a revisited question", () => {
  let session;

  beforeEach(() => {
    session = {
      _id: "sess-1",
      role: "Backend Developer",
      interviewType: "Technical",
      difficulty: "Medium",
      questionCount: 5,
      questionsAsked: 3,
      questions: [question("q1"), question("q2"), question("q3")],
      save: jest.fn().mockResolvedValue(true),
    };
    InterviewSession.findOne.mockReturnValue({ populate: jest.fn().mockResolvedValue(session) });
    Answer.findOneAndUpdate.mockResolvedValue({ _id: "ans-1", save: jest.fn() });
    Answer.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({ sort: jest.fn().mockResolvedValue([]) }),
    });
    InterviewQuestion.findById.mockReturnValue({ lean: jest.fn().mockResolvedValue(question("q3")) });
    buildInterviewContext.mockResolvedValue({ askedQuestionTexts: [], answeredQuestionIds: [] });
    evaluateAndGenerateFollowUp.mockResolvedValue({
      evaluation: null,
      followUp: { question: "A brand new follow-up question?" },
    });
    streamFollowUpQuestion.mockResolvedValue("A brand new follow-up question?");
    createFollowUpQuestion.mockResolvedValue(question("q4"));
  });

  const submit = (path, questionId) =>
    request(app)
      .post(`/api/answers/${path}`)
      .set("Authorization", `Bearer ${jwt.sign({ id: "user-1" }, process.env.JWT_SECRET)}`)
      .send({ interviewId: "sess-1", questionId, answer: "Edited answer" });

  const expectSavedWithoutNewQuestion = (questionId) => {
    expect(Answer.findOneAndUpdate).toHaveBeenCalledWith(
      { interviewId: "sess-1", questionId, user: "user-1" },
      { answer: "Edited answer" },
      expect.any(Object)
    );
    expect(evaluateAndGenerateFollowUp).not.toHaveBeenCalled();
    expect(streamFollowUpQuestion).not.toHaveBeenCalled();
    expect(createFollowUpQuestion).not.toHaveBeenCalled();
    expect(session.questionsAsked).toBe(3);
    expect(session.questions).toHaveLength(3);
  };

  it("saves the edit and returns the question that was already asked next", async () => {
    const res = await submit("submit", "q2");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ isLastQuestion: false, nextQuestion: question("q3") });
    expectSavedWithoutNewQuestion("q2");
  });

  it("still moves forward once every question has been asked", async () => {
    session.questionCount = 3;

    const res = await submit("submit", "q1");

    expect(res.body).toMatchObject({ isLastQuestion: false, nextQuestion: question("q2") });
  });

  it("behaves the same on the streaming endpoint", async () => {
    const res = await submit("submit-stream", "q2");

    expect(res.text).toContain("event: complete");
    expect(res.text).toContain('"_id":"q3"');
    expectSavedWithoutNewQuestion("q2");
  });

  it("generates a follow-up when the latest question is answered", async () => {
    const res = await submit("submit", "q3");

    expect(res.body.nextQuestion._id).toBe("q4");
    expect(evaluateAndGenerateFollowUp).toHaveBeenCalledTimes(1);
    expect(session.questionsAsked).toBe(4);
  });
});
