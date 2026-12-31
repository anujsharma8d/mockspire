const request = require("supertest");
const jwt = require("jsonwebtoken");

const mockGenerateContent = jest.fn();
const mockGenerateContentStream = jest.fn();
jest.mock("@google/genai", () => ({
  GoogleGenAI: jest.fn(() => ({
    models: {
      generateContent: mockGenerateContent,
      generateContentStream: mockGenerateContentStream,
    },
  })),
}));
jest.mock("../models/Answer");
jest.mock("../models/Result");

const mongoose = require("mongoose");
const InterviewSession = require("../models/InterviewSession");
const InterviewQuestion = require("../models/InterviewQuestion");
const Answer = require("../models/Answer");
const Result = require("../models/Result");
const { INTERVIEW_LANGUAGES, buildLanguageInstruction } = require("../services/languageService");
const { getLocalizedQuestions, getFallbackFeedback } = require("../services/localizedFallbacks");
const { getFallbackQuestion } = require("../services/fallbackQuestionBank");
const { selectQuestionFromBank } = require("../services/questionSelectionService");
const {
  buildInitialQuestionPrompt,
  buildResumeFallbackQuestion,
  isDuplicateQuestion,
} = require("../services/resumeInterviewService");
const app = require("../app");

const SETUP = { interviewType: "Technical", role: "Backend Developer", difficulty: "Easy", questionCount: 3 };
const OTHER_LANGUAGES = Object.keys(INTERVIEW_LANGUAGES).filter((tag) => tag !== "en-US");
const SPANISH_QUESTION = "¿Cómo diseñarías el índice de una tabla con muchas escrituras?";

const send = (method, path, body) =>
  request(app)
    [method](path)
    .set("Authorization", `Bearer ${jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET)}`)
    .send(body);
const reply = (json) => ({ text: JSON.stringify(json) });
const lastPrompt = () => mockGenerateContent.mock.calls.at(-1)[0].contents;

describe("interview language", () => {
  let createSession;
  let createQuestion;

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(InterviewSession.prototype, "save").mockResolvedValue();
    createSession = jest.spyOn(InterviewSession, "create").mockImplementation(async (doc) => new InterviewSession(doc));
    createQuestion = jest.spyOn(InterviewQuestion, "create").mockImplementation(async (doc) => new InterviewQuestion(doc));
  });

  describe("starting an interview", () => {
    beforeEach(() => {
      mockGenerateContent.mockResolvedValue(reply({ questions: [{ question: SPANISH_QUESTION }] }));
    });

    it("stores the language and asks Gemini for a question in it", async () => {
      const res = await send("post", "/api/interview/start", { ...SETUP, language: "es-ES" });

      expect(res.status).toBe(201);
      expect(lastPrompt()).toContain("held in Spanish (es-ES)");
      expect(createSession).toHaveBeenCalledWith(expect.objectContaining({ language: "es-ES" }));
      expect(createQuestion).toHaveBeenCalledWith(
        expect.objectContaining({ language: "es-ES", question: SPANISH_QUESTION })
      );
    });

    it("applies to resume-based interviews as well", async () => {
      const res = await send("post", "/api/interview/start", {
        interviewType: "Technical",
        questionCount: 3,
        language: "fr-FR",
        resumeData: { skills: ["Redis"] },
      });

      expect(res.status).toBe(201);
      expect(lastPrompt()).toContain("CANDIDATE RESUME CONTEXT");
      expect(lastPrompt()).toContain("held in French (fr-FR)");
    });

    it("defaults to English when no language is sent", async () => {
      const res = await send("post", "/api/interview/start", SETUP);

      expect(res.status).toBe(201);
      expect(createSession).toHaveBeenCalledWith(expect.objectContaining({ language: "en-US" }));
      expect(lastPrompt()).not.toContain("LANGUAGE:");
    });

    it.each(["xx-XX", "toString", ["es-ES"]])("rejects the unsupported language %p", async (language) => {
      const res = await send("post", "/api/interview/start", { ...SETUP, language });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Unsupported interview language");
      expect(mockGenerateContent).not.toHaveBeenCalled();
      expect(createSession).not.toHaveBeenCalled();
    });

    it("uses a localized question when Gemini fails, with or without a resume", async () => {
      mockGenerateContent.mockRejectedValue(new Error("bad key"));
      const german = getLocalizedQuestions("de-DE", "Technical").map((item) => item.question);

      await send("post", "/api/interview/start", { ...SETUP, language: "de-DE" });
      await send("post", "/api/interview/start", {
        ...SETUP,
        language: "de-DE",
        resumeData: { skills: ["Redis"] },
      });

      expect(createQuestion).toHaveBeenCalledTimes(2);
      for (const [doc] of createQuestion.mock.calls) expect(german).toContain(doc.question);
    });
  });

  describe("during an interview", () => {
    let session;
    let answer;

    beforeEach(() => {
      const question = new InterviewQuestion({
        interviewId: new mongoose.Types.ObjectId(),
        category: "Technical",
        role: "Backend Developer",
        difficulty: "Easy",
        language: "es-ES",
        question: "¿Qué es un índice en una base de datos?",
      });
      session = new InterviewSession({ ...SETUP, user: new mongoose.Types.ObjectId(), language: "es-ES", questionsAsked: 1 });
      session.questions = [question];
      answer = { _id: "a1", questionId: question, answer: "Acelera las búsquedas.", save: jest.fn() };

      jest.spyOn(InterviewSession, "findOne").mockReturnValue({ populate: async () => session });
      jest.spyOn(InterviewQuestion, "findById").mockReturnValue({ lean: async () => question });
      jest.spyOn(InterviewQuestion, "find").mockReturnValue({ limit: () => ({ lean: async () => [] }) });
      Answer.findOneAndUpdate.mockResolvedValue(answer);
      Answer.find.mockReturnValue({ populate: () => ({ sort: async () => [answer] }) });
    });

    const submit = (path) =>
      send("post", `/api/answers/${path}`, {
        interviewId: String(session._id),
        questionId: String(session.questions[0]._id),
        answer: "Acelera las búsquedas.",
      });

    it("tells the client which language to use", async () => {
      const res = await send("get", `/api/interview/${session._id}/first-question`);

      expect(res.body.interviewDetails.language).toBe("es-ES");
    });

    it("evaluates the answer and asks the follow-up in the language", async () => {
      mockGenerateContent.mockResolvedValue(
        reply({ evaluation: { correctness: 8, depth: 6, clarity: 7, gaps: [] }, followUp: { question: SPANISH_QUESTION } })
      );

      const res = await submit("submit");

      expect(lastPrompt()).toContain("held in Spanish (es-ES)");
      expect(lastPrompt()).toContain("never lower a score because it is not in English");
      expect(res.body.nextQuestion.question).toBe(SPANISH_QUESTION);
      expect(createQuestion).toHaveBeenCalledWith(expect.objectContaining({ language: "es-ES" }));
    });

    it("streams the follow-up in the language", async () => {
      mockGenerateContentStream.mockResolvedValue([{ text: SPANISH_QUESTION }]);

      const res = await submit("submit-stream");

      expect(mockGenerateContentStream.mock.calls[0][0].contents).toContain("held in Spanish (es-ES)");
      expect(res.text).toContain(SPANISH_QUESTION);
      expect(createQuestion).toHaveBeenCalledWith(expect.objectContaining({ language: "es-ES" }));
    });

    it.each(["submit", "submit-stream"])("falls back to a localized follow-up on %s", async (path) => {
      mockGenerateContent.mockRejectedValue(new Error("bad key"));
      mockGenerateContentStream.mockRejectedValue(new Error("bad key"));

      await submit(path);

      const spanish = getLocalizedQuestions("es-ES", "Technical").map((item) => item.question);
      expect(spanish).toContain(createQuestion.mock.calls[0][0].question);
      expect(createQuestion.mock.calls[0][0].language).toBe("es-ES");
    });
  });

  describe("results", () => {
    const useSession = (session) => {
      jest.spyOn(InterviewSession, "findOne").mockReturnValue({ lean: async () => session });
      jest.spyOn(InterviewSession, "findByIdAndUpdate").mockResolvedValue({});
      Answer.find.mockReturnValue({
        populate: async () => [
          {
            questionId: { _id: "q1", question: "¿Qué es un índice?" },
            answer: "Acelera las búsquedas.",
            evaluation: { correctness: 8, depth: 6, clarity: 7, gaps: ["índices compuestos"] },
          },
        ],
      });
      Result.findOneAndUpdate.mockImplementation(async (_filter, doc) => doc);
    };

    it("asks for the final feedback in the language", async () => {
      useSession({ language: "es-ES" });
      mockGenerateContent.mockResolvedValue(reply({ overallScore: 80, overallFeedback: "Bien.", questions: [] }));

      await send("post", "/api/results", { interviewId: "s1" });

      expect(lastPrompt()).toContain("held in Spanish (es-ES)");
    });

    it("writes the fallback feedback in the language", async () => {
      useSession({ language: "es-ES" });
      mockGenerateContent.mockRejectedValue(new Error("bad key"));

      const res = await send("post", "/api/results", { interviewId: "s1" });

      expect(res.body.overallFeedback).toContain("Buen trabajo");
      expect(res.body.questions[0].feedback).toBe(
        "Tu respuesta mostró conocimientos relevantes, con una profundidad de 6/10 y una claridad de 7/10. " +
          "Aspectos que conviene repasar: índices compuestos."
      );
    });

    it("treats sessions without a language as English", async () => {
      useSession({});
      mockGenerateContent.mockRejectedValue(new Error("bad key"));

      const generated = await send("post", "/api/results", { interviewId: "s1" });
      Result.findOne.mockReturnValue({ lean: async () => ({ overallScore: 80 }) });
      const fetched = await send("get", "/api/results/s1");

      expect(lastPrompt()).not.toContain("LANGUAGE:");
      expect(generated.body.overallFeedback).toMatch(/^Good effort/);
      expect(fetched.body.language).toBe("en-US");
    });
  });

  describe("question selection", () => {
    it.each([
      ["es-ES", "es-ES"],
      ["en-US", { $in: ["en-US", null] }],
      [undefined, { $in: ["en-US", null] }],
    ])("only reuses saved questions in the same language (%s)", async (language, expected) => {
      const find = jest
        .spyOn(InterviewQuestion, "find")
        .mockReturnValue({ limit: () => ({ lean: async () => [] }) });

      await selectQuestionFromBank({ role: "Backend Developer", category: "Technical", suggestedTopic: "Redis", language });

      expect(find.mock.calls[0][0].language).toEqual(expected);
    });

    it("compares accented questions by their full words", () => {
      expect(isDuplicateQuestion("¿Cómo diseñarías una API pública?", ["cómo diseñarías una api pública"])).toBe(true);
      expect(isDuplicateQuestion("¿Cómo diseñarías una API pública?", [SPANISH_QUESTION])).toBe(false);
    });

    it.each(OTHER_LANGUAGES)("has complete fallback content for %s", (language) => {
      for (const interviewType of ["Technical", "System Design", "Behavioral", "HR"]) {
        const questions = getLocalizedQuestions(language, interviewType);
        const asked = questions.slice(1).map((item) => item.question);
        expect(new Set(questions.map((item) => item.question)).size).toBe(4);
        expect(getFallbackQuestion({ interviewType, language, excludeQuestions: asked }).question).toBe(
          questions[0].question
        );
      }
      const feedback = getFallbackFeedback(language);
      expect(feedback).not.toBe(getFallbackFeedback("en-US"));
      expect(feedback.overall(80)).toContain("80");
    });
  });

  it("leaves English prompts and resume fallbacks as they were", () => {
    const resumeContext = { skills: ["Redis"] };
    const setup = { ...SETUP, resumeContext };

    expect(buildLanguageInstruction("en-US", "the question")).toBe("");
    expect(buildInitialQuestionPrompt({ ...setup, language: "en-US" })).toBe(buildInitialQuestionPrompt(setup));
    expect(buildResumeFallbackQuestion({ ...setup, language: "en-US" }).question).toContain("Redis");
    expect(buildResumeFallbackQuestion({ ...setup, language: "es-ES" })).toBeNull();
  });
});
