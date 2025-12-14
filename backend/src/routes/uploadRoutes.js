const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { uploadCsvAndSchedule } = require("../controllers/uploadController");

const router = express.Router();

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("📁 uploads folder created");
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.post("/csv", upload.single("file"), uploadCsvAndSchedule);

module.exports = router;
