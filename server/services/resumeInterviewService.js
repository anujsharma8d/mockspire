const { buildLanguageInstruction, resolveLanguage, DEFAULT_LANGUAGE } = require("./languageService");

const STOP_WORDS = new Set([
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "in", "on", "at", "to", "for", "of", "with", "by", "from", "and", "or",
    "how", "what", "why", "when", "where", "which", "who", "you", "your",
    "can", "could", "would", "should", "do", "did", "does", "have", "has",
    "had", "this", "that", "these", "those", "about", "into", "tell", "me",
    "explain", "describe"
]);

const CODE_HINT_LIMIT = 1500;

function toCleanStringList(value, maxItems = 15) {
    if (!value) return [];
    const items = Array.isArray(value)
        ? value
        : typeof value === "string"
            ? value.split(/[,;\n]+/)
            : [];
    const seen = new Set();
    const result = [];
    for (const entry of items) {
        let text = "";
        if (typeof entry === "string") {
            text = entry.trim();
        } else if (entry && typeof entry === "object") {
            text = [entry.title, entry.name, entry.role, entry.company, entry.degree, entry.institution, entry.description]
                .filter((part) => typeof part === "string" && part.trim().length > 0)
                .map((part) => part.trim())
                .join(" - ");
        }
        if (!text) continue;
        const key = text.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(text.slice(0, 200));
        if (result.length >= maxItems) break;
    }
    return result;
}

/**
 * Normalizes parsed resume input into a safe, bounded structure.
 * Returns null if no usable fields exist.
 */
function normalizeResumeContext(rawResume) {
    if (!rawResume) return null;

    if (typeof rawResume === "string") {
        const cleaned = rawResume.trim().slice(0, CODE_HINT_LIMIT);
        if (!cleaned) return null;
        return {
            skills: [],
            experience: [],
            projects: [],
            education: [],
            summary: cleaned
        };
    }

    if (typeof rawResume !== "object" || Array.isArray(rawResume)) {
        return null;
    }

    const skills = toCleanStringList(rawResume.skills, 20);
    const experience = toCleanStringList(rawResume.experience, 10);
    const projects = toCleanStringList(rawResume.projects, 10);
    const education = toCleanStringList(rawResume.education, 6);
    const rawSummary = typeof rawResume.summary === "string"
        ? rawResume.summary
        : typeof rawResume.rawText === "string"
            ? rawResume.rawText
            : "";
    const summary = rawSummary.trim().slice(0, CODE_HINT_LIMIT);

    if (!skills.length && !experience.length && !projects.length && !education.length && !summary) {
        return null;
    }

    return {
        skills,
        experience,
        projects,
        education,
        summary
    };
}

/**
 * Checks whether normalized resume context has enough information to personalize questions.
 */
function hasSufficientResumeContext(resumeContext) {
    if (!resumeContext || typeof resumeContext !== "object") return false;
    const itemCount =
        (Array.isArray(resumeContext.skills) ? resumeContext.skills.length : 0) +
        (Array.isArray(resumeContext.experience) ? resumeContext.experience.length : 0) +
        (Array.isArray(resumeContext.projects) ? resumeContext.projects.length : 0) +
        (Array.isArray(resumeContext.education) ? resumeContext.education.length : 0);

    if (itemCount > 0) return true;
    return typeof resumeContext.summary === "string" && resumeContext.summary.trim().length >= 20;
}

function formatResumePromptSection(resumeContext) {
    if (!hasSufficientResumeContext(resumeContext)) return "";
    const lines = [];
    if (resumeContext.skills?.length) lines.push(`Skills: ${resumeContext.skills.join(", ")}`);
    if (resumeContext.experience?.length) lines.push(`Experience: ${resumeContext.experience.join(" | ")}`);
    if (resumeContext.projects?.length) lines.push(`Projects: ${resumeContext.projects.join(" | ")}`);
    if (resumeContext.education?.length) lines.push(`Education: ${resumeContext.education.join(" | ")}`);
    if (resumeContext.summary) lines.push(`Summary: ${resumeContext.summary}`);
    return `CANDIDATE RESUME CONTEXT:\n${lines.join("\n")}`;
}

function normalizeQuestionText(text) {
    return String(text || "")
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function tokenizeSignificant(text) {
    return normalizeQuestionText(text)
        .split(" ")
        .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

/**
 * Prevents repeating or closely rephrasing previously asked questions.
 */
function isDuplicateQuestion(candidateQuestion, askedQuestions = []) {
    const normCandidate = normalizeQuestionText(candidateQuestion);
    if (!normCandidate) return true;

    const candTokens = new Set(tokenizeSignificant(normCandidate));

    for (const prev of askedQuestions) {
        const normPrev = normalizeQuestionText(prev);
        if (!normPrev) continue;
        if (normCandidate === normPrev) return true;
        if (normCandidate.length > 15 && normPrev.length > 15) {
            if (normCandidate.includes(normPrev) || normPrev.includes(normCandidate)) {
                return true;
            }
        }
        if (candTokens.size >= 4) {
            const prevTokens = new Set(tokenizeSignificant(normPrev));
            if (prevTokens.size >= 4) {
                let overlap = 0;
                for (const t of candTokens) {
                    if (prevTokens.has(t)) overlap += 1;
                }
                const union = new Set([...candTokens, ...prevTokens]).size;
                if (union > 0 && overlap / union >= 0.8) {
                    return true;
                }
            }
        }
    }
    return false;
}

function buildInitialQuestionPrompt({ interviewType, role, difficulty, resumeContext, language }) {
    const languageInstruction = buildLanguageInstruction(language, "the question");
    const resumeSection = formatResumePromptSection(resumeContext);
    if (resumeSection) {
        return `
            You are an expert interviewer.
            Generate exactly 1 interview question.

            Interview Type: ${interviewType}

            ${resumeSection}

            Requirements:
            1. Question must match the ${interviewType} interview type.
            2. Tailor the question directly to the candidate's listed skills, projects, experience, or education.
            3. Make the question a realistic interview question.
            4. Do not provide answers.
            5. Return ONLY valid JSON.

            Return exactly this format:
            {
                "questions": [
                    {
                        "question": "Question here"
                    }
                ]
            }
${languageInstruction}`;
    }

    return `
            You are an expert interviewer.
            Generate exactly 1 interview question.

            Interview Type: ${interviewType}
            Role: ${role}
            Difficulty: ${difficulty}

            Requirements:
            1. Question must match the interview type.
            2. Question must be relevant to the selected role.
            3. Question must match the selected difficulty.
            4. Make the question a realistic interview question.
            5. Do not provide answers.
            6. Return ONLY valid JSON.

            Return exactly this format:
            {
                "questions": [
                    {
                        "question": "Question here"
                    }
                ]
            }
${languageInstruction}`;
}

function buildResumeFallbackQuestion({
    role = "Software Engineer",
    interviewType = "Technical",
    difficulty = "Medium",
    resumeContext,
    excludeQuestions = [],
    language
}) {
    if (!hasSufficientResumeContext(resumeContext)) {
        return null;
    }

    // These templates are English only; other languages use the localized fallback questions
    if (resolveLanguage(language) !== DEFAULT_LANGUAGE) {
        return null;
    }

    const skill = resumeContext.skills?.[0] || role;
    const secondarySkill = resumeContext.skills?.[1] || skill;
    const project = resumeContext.projects?.[0] || "one of the key projects on your resume";
    const exp = resumeContext.experience?.[0] || "your most recent role";
    const edu = resumeContext.education?.[0] || "your academic background";

    const byType = {
        Technical: [
            { question: `Looking at your experience with ${skill}, how did you apply it in ${project} and what technical challenges did you solve?`, topic: skill },
            { question: `In ${exp}, how did you test, debug, and optimize the performance of systems built with ${secondarySkill}?`, topic: secondarySkill },
            { question: `Which core computer science or engineering concepts from ${edu} proved most useful when working with ${skill}?`, topic: skill }
        ],
        "System Design": [
            { question: `Based on ${project} from your resume, how would you redesign its architecture to handle 10x traffic using ${skill}?`, topic: "System Architecture" },
            { question: `Thinking about ${exp}, what key scalability, caching, or data-modeling trade-offs did you make with ${skill}?`, topic: "Scalability" },
            { question: `How would you design a fault-tolerant service around ${secondarySkill} that improves on the architecture of ${project}?`, topic: "Fault Tolerance" }
        ],
        Behavioral: [
            { question: `Tell me about a difficult technical disagreement or setback you faced during ${project} and how you resolved it.`, topic: "Conflict Resolution" },
            { question: `In ${exp}, describe a time you had to learn ${skill} quickly under a tight deadline. What was the outcome?`, topic: "Adaptability" },
            { question: `What was the toughest decision you made while working on ${project}, and what would you do differently today?`, topic: "Ownership" }
        ],
        HR: [
            { question: `Walking through your background in ${exp} and ${edu}, what motivates you to pursue this ${role} position?`, topic: "Motivation" },
            { question: `Which achievement from ${project} are you proudest of, and how does it prepare you for a ${role} role here?`, topic: "Career Highlights" },
            { question: `How do you keep your skills in ${skill} and ${secondarySkill} sharp alongside your day-to-day work?`, topic: "Continuous Learning" }
        ]
    };

    const candidates = byType[interviewType] || byType.Technical;
    for (const item of candidates) {
        if (!isDuplicateQuestion(item.question, excludeQuestions)) {
            return {
                question: item.question,
                topic: item.topic,
                difficulty,
                category: interviewType
            };
        }
    }

    return null;
}

module.exports = {
    normalizeResumeContext,
    hasSufficientResumeContext,
    formatResumePromptSection,
    isDuplicateQuestion,
    buildInitialQuestionPrompt,
    buildResumeFallbackQuestion
};
