const router = require("express").Router();

const uploadAndParse = require("../controllers/ResumeController");
const auth = require("../middleware/auth");
const uploadResume = require("../middleware/uploadResume");

// auth runs first, so files from signed-out users are never processed
router.post("/parse", auth, uploadResume, uploadAndParse);

module.exports = router;