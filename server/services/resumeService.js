const MAX_PAGES = 10;

const HEADINGS = {
    skills: ["skills", "technical skills", "key skills"],
    experience: ["experience", "work experience", "professional experience", "internships"],
    projects: ["projects", "personal projects", "academic projects"],
    education: ["education", "academic background"],
    certifications: ["certifications", "certificates", "licenses and certifications", "honors and certifications"]
};

// Other headings that end the section above them
const OTHER_HEADINGS = ["summary", "objective", "profile", "achievements", "awards", "languages", "interests", "hobbies", "references"];

class ResumeError extends Error {}

const extractText = async (buffer) => {
    let parser;
    try {
        const { PDFParse } = require("pdf-parse");
        parser = new PDFParse({ data: new Uint8Array(buffer) });

        const { total } = await parser.getInfo();
        if (total > MAX_PAGES) {
            throw new ResumeError(`Resume must be ${MAX_PAGES} pages or fewer`);
        }

        const { pages } = await parser.getText();
        return pages.map((page) => page.text).join("\n").trim();
    } catch (err) {
        if (err instanceof ResumeError) throw err;
        throw new ResumeError("Could not read this PDF. It may be corrupted or password protected");
    } finally {
        if (parser) await parser.destroy();
    }
};

const parseSections = (text) => {
    const sections = Object.fromEntries(Object.keys(HEADINGS).map((key) => [key, []]));
    let current = null;

    for (const raw of text.split("\n")) {
        const line = raw.trim();
        if (!line) continue;

        const heading = line.toLowerCase().replace("&", "and").replace(/\s*:$/, "");
        const match = Object.keys(HEADINGS).find((key) => HEADINGS[key].includes(heading));

        if (match) current = match;
        else if (OTHER_HEADINGS.includes(heading)) current = null;
        else if (current) sections[current].push(line);
    }

    // Skills are usually written as a list, so split them into single items
    sections.skills = sections.skills
        .flatMap((line) => line.replace(/^[^:]{1,30}:/, "").split(/[,|•;]/))
        .map((skill) => skill.trim())
        .filter(Boolean);

    return sections;
};

const parseResume = async (buffer) => {
    const text = await extractText(buffer);

    if (!text) {
        throw new ResumeError("No text found. Scanned or image-only resumes are not supported");
    }

    return parseSections(text);
};

module.exports = { parseResume, parseSections, ResumeError };