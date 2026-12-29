jest.mock("../models/InterviewSession");
jest.mock("../models/InterviewQuestion");
jest.mock("../models/Answer");
jest.mock("../models/Result");
jest.mock("../services/geminiService", () => ({
    generateInterviewQuestions: jest.fn(),
    generateInterviewFeedback: jest.fn(),
}));
jest.mock("../services/adaptiveInterviewService", () => ({
    evaluateAndGenerateFollowUp: jest.fn(),
    streamFollowUpQuestion: jest.fn(),
}));
jest.mock("../services/questionSelectionService", () => {
    const actual = jest.requireActual("../services/questionSelectionService");
    return {
        ...actual,
        selectQuestionFromBank: jest.fn(),
        createFollowUpQuestion: jest.fn(),
        buildInterviewContext: jest.fn(),
    };
});

const InterviewSession = require("../models/InterviewSession");
const InterviewQuestion = require("../models/InterviewQuestion");
const Answer = require("../models/Answer");
const Result = require("../models/Result");
const { generateInterviewQuestions, generateInterviewFeedback } = require("../services/geminiService");
const { evaluateAndGenerateFollowUp } = require("../services/adaptiveInterviewService");
const {
    selectQuestionFromBank,
    createFollowUpQuestion,
    buildInterviewContext,
} = require("../services/questionSelectionService");
const { startInterview } = require("../controllers/InterviewController");
const { submitAnswer } = require("../controllers/AnswerController");
const { generateResult } = require("../controllers/ResultController");
const {
    normalizeResumeContext,
    hasSufficientResumeContext,
    isDuplicateQuestion,
    buildInitialQuestionPrompt,
    buildResumeFallbackQuestion,
} = require("../services/resumeInterviewService");

function mockRes() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

const SAMPLE_RESUME = {
    skills: ["Node.js", "Redis", "PostgreSQL"],
    experience: ["Backend Engineer at Acme Corp (2 years)"],
    projects: ["Real-time Order Queue"],
    education: ["B.Tech in Computer Science"],
};

describe("Resume-based AI interview generation", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("normalizes resume data and detects insufficient context", () => {
        expect(normalizeResumeContext(null)).toBeNull();
        expect(normalizeResumeContext("   ")).toBeNull();
        expect(hasSufficientResumeContext(normalizeResumeContext({ summary: "short" }))).toBe(false);

        const norm = normalizeResumeContext(SAMPLE_RESUME);
        expect(hasSufficientResumeContext(norm)).toBe(true);
        expect(norm.skills).toEqual(["Node.js", "Redis", "PostgreSQL"]);
    });

    it("prevents duplicate or near-duplicate questions", () => {
        const asked = ["How did you use Redis in Real-time Order Queue?"];
        expect(isDuplicateQuestion("How did you use Redis in Real-time Order Queue?", asked)).toBe(true);
        expect(isDuplicateQuestion("how did you use redis in real time order queue", asked)).toBe(true);
        expect(isDuplicateQuestion("Explain database indexing trade-offs in PostgreSQL.", asked)).toBe(false);
    });

    it.each(["Technical", "HR", "Behavioral", "System Design"])(
        "builds resume-aware fallback questions for %s interviews",
        (interviewType) => {
            const q = buildResumeFallbackQuestion({
                role: "Backend Developer",
                interviewType,
                difficulty: "Medium",
                resumeContext: SAMPLE_RESUME,
                excludeQuestions: [],
            });
            expect(q).not.toBeNull();
            expect(q.category).toBe(interviewType);
            expect(q.question.length).toBeGreaterThan(15);
        }
    );

    it("starts a resume-based interview and persists resumeContext without breaking No Resume flow", async () => {
        generateInterviewQuestions.mockResolvedValue({
            questions: [{ question: "How did you design Redis caching in Real-time Order Queue?" }],
        });
        const saveMock = jest.fn().mockResolvedValue(true);
        InterviewSession.create.mockResolvedValue({ _id: "sess-1", questions: [], save: saveMock });
        InterviewQuestion.create.mockResolvedValue({ _id: "q-1" });

        const req = {
            user: { id: "user-1" },
            body: {
                interviewType: "Technical",
                questionCount: 5,
                resumeData: SAMPLE_RESUME,
            },
        };
        const res = mockRes();

        await startInterview(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(generateInterviewQuestions).toHaveBeenCalledTimes(1);
        const promptArg = generateInterviewQuestions.mock.calls[0][0];
        expect(promptArg).toContain("CANDIDATE RESUME CONTEXT");
        expect(promptArg).toContain("Real-time Order Queue");
        expect(promptArg).not.toContain("Role:");
        expect(promptArg).not.toContain("Difficulty:");
        expect(InterviewSession.create).toHaveBeenCalledWith(
            expect.objectContaining({
                isResumeBased: true,
                resumeContext: expect.objectContaining({ skills: ["Node.js", "Redis", "PostgreSQL"] }),
            })
        );
    });

    it("falls back to resume-aware question when AI fails on startInterview", async () => {
        generateInterviewQuestions.mockRejectedValue(new Error("429 Rate Limit"));
        const saveMock = jest.fn().mockResolvedValue(true);
        InterviewSession.create.mockResolvedValue({ _id: "sess-2", questions: [], save: saveMock });
        InterviewQuestion.create.mockResolvedValue({ _id: "q-2" });

        const req = {
            user: { id: "user-1" },
            body: {
                interviewType: "System Design",
                role: "Backend Developer",
                difficulty: "Hard",
                questionCount: 3,
                resumeData: SAMPLE_RESUME,
            },
        };
        const res = mockRes();

        await startInterview(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(InterviewQuestion.create).toHaveBeenCalledWith(
            expect.objectContaining({
                question: expect.stringContaining("Real-time Order Queue"),
            })
        );
    });

    it("keeps existing No Resume flow untouched when resumeData is omitted or insufficient", async () => {
        generateInterviewQuestions.mockResolvedValue({
            questions: [{ question: "What is event-driven architecture?" }],
        });
        const saveMock = jest.fn().mockResolvedValue(true);
        InterviewSession.create.mockResolvedValue({ _id: "sess-3", questions: [], save: saveMock });
        InterviewQuestion.create.mockResolvedValue({ _id: "q-3" });

        const req = {
            user: { id: "user-1" },
            body: {
                interviewType: "Technical",
                role: "Backend Developer",
                difficulty: "Easy",
                questionCount: 3,
            },
        };
        const res = mockRes();

        await startInterview(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(buildInitialQuestionPrompt({ interviewType: "Technical", role: "Backend Developer", difficulty: "Easy" }))
            .not.toContain("CANDIDATE RESUME CONTEXT");
        expect(InterviewSession.create).toHaveBeenCalledWith(
            expect.objectContaining({
                isResumeBased: false,
                resumeContext: null,
            })
        );
    });

    it("passes resumeContext to adaptive follow-up and rejects duplicate AI questions", async () => {
        const askedQ = "How did you use Redis in Real-time Order Queue?";
        const sessionSave = jest.fn().mockResolvedValue(true);
        const session = {
            _id: "sess-1",
            user: "user-1",
            role: "Backend Developer",
            interviewType: "Technical",
            difficulty: "Medium",
            questionCount: 3,
            questionsAsked: 1,
            questions: ["q-1"],
            resumeContext: SAMPLE_RESUME,
            save: sessionSave,
        };
        InterviewSession.findOne.mockReturnValue({
            populate: jest.fn().mockResolvedValue(session),
        });
        Answer.findOneAndUpdate.mockResolvedValue({
            _id: "ans-1",
            save: jest.fn().mockResolvedValue(true),
        });
        InterviewQuestion.findById.mockReturnValue({
            lean: jest.fn().mockResolvedValue({ _id: "q-1", question: askedQ }),
        });
        Answer.find.mockReturnValue({
            populate: jest.fn().mockReturnValue({
                sort: jest.fn().mockResolvedValue([]),
            }),
        });
        buildInterviewContext.mockResolvedValue({
            previousAnswers: [{ question: askedQ, answer: "Used Redis pub/sub." }],
            coveredTopics: ["Redis"],
            answeredQuestionIds: ["q-1"],
            askedQuestionTexts: [askedQ],
        });
        // AI returns an exact duplicate of askedQ
        evaluateAndGenerateFollowUp.mockResolvedValue({
            evaluation: { correctness: 8, depth: 7, clarity: 8, gaps: [], suggestedTopic: "Redis" },
            followUp: { question: askedQ, topic: "Redis" },
        });
        createFollowUpQuestion.mockResolvedValue({
            _id: "q-2",
            question: "In Backend Engineer at Acme Corp (2 years), how did you test, debug, and optimize...",
            difficulty: "Medium",
            category: "Technical",
        });

        const req = {
            user: { id: "user-1" },
            body: { interviewId: "sess-1", questionId: "q-1", answer: "I used Redis pub/sub for events." },
        };
        const res = mockRes();

        await submitAnswer(req, res);

        expect(evaluateAndGenerateFollowUp).toHaveBeenCalledWith(
            expect.objectContaining({ resumeContext: SAMPLE_RESUME })
        );
        expect(createFollowUpQuestion).toHaveBeenCalledWith(
            expect.objectContaining({
                question: expect.not.stringMatching(/^How did you use Redis in Real-time Order Queue\?$/i),
            })
        );
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ isLastQuestion: false }));
    });

    it("includes resumeContext in generateResult feedback prompt", async () => {
        Answer.find.mockReturnValue({
            populate: jest.fn().mockResolvedValue([
                {
                    questionId: { _id: "q-1", question: "How did you use Redis?" },
                    answer: "Used Redis streams.",
                    evaluation: { correctness: 8, depth: 8, clarity: 8, gaps: [] },
                },
            ]),
        });
        InterviewSession.findOne.mockReturnValue({
            lean: jest.fn().mockResolvedValue({ _id: "sess-1", resumeContext: SAMPLE_RESUME }),
        });
        generateInterviewFeedback.mockResolvedValue({
            overallScore: 85,
            overallFeedback: "Strong resume-aligned answers.",
            questions: [{ question: "How did you use Redis?", answer: "Used Redis streams.", score: 8, feedback: "Good", idealAnswer: "..." }],
        });
        Result.findOneAndUpdate.mockResolvedValue({ _id: "res-1", overallScore: 85 });
        InterviewSession.findByIdAndUpdate.mockResolvedValue({});

        const req = { user: { id: "user-1" }, body: { interviewId: "sess-1" } };
        const res = mockRes();

        await generateResult(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(generateInterviewFeedback.mock.calls[0][0]).toContain("CANDIDATE RESUME CONTEXT");
        expect(selectQuestionFromBank).not.toHaveBeenCalled();
    });
});
