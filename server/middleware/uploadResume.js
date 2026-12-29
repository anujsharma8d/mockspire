const multer = require("multer");

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// The file is kept in memory only, so the resume is never written to disk
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_SIZE, files: 1, fields: 0 }
}).single("resume");

const uploadResume = (req, res, next) => {
    upload(req, res, (err) => {
        if (err) {
            const tooLarge = err.code === "LIMIT_FILE_SIZE";
            return res.status(tooLarge ? 413 : 400).json({
                message: tooLarge ? "File must be 2 MB or smaller" : "Invalid upload"
            });
        }

        if (!req.file) {
            return res.status(400).json({ message: "Please upload a resume in the 'resume' field" });
        }

        // Check the file's first bytes, because its name and type can be faked
        if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
            return res.status(415).json({ message: "Only PDF files are allowed" });
        }

        next();
    });
};

module.exports = uploadResume;