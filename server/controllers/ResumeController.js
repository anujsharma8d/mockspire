const { parseResume, ResumeError } = require("../services/resumeService");

const uploadAndParse = async (req, res) => {
    try {
        const resume = await parseResume(req.file.buffer);

        // Personal data: tell browsers and proxies not to store it
        res.set("Cache-Control", "no-store");
        res.status(200).json({ resume });
    } catch (err) {
        if (err instanceof ResumeError) {
            return res.status(422).json({ message: err.message });
        }

        // Log only the error type, never the resume text
        console.error("Resume parsing failed:", err.name);
        res.status(500).json({ message: "Could not parse the resume" });
    }
};

module.exports = uploadAndParse;