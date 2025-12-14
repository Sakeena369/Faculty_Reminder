// src/controllers/uploadController.js

const FacultyDuty = require("../models/FacultyDuty");
const { parseCSVToFacultyDuties } = require("../utils/csvParser");
const { computeReminderTimes } = require("../utils/timeUtils");
const {
  sendNotificationForDuty,
  scheduleRemindersForDuty,
} = require("../services/schedulerService");

// Helper to generate normalized facultyKey
function generateFacultyKey(email, phone) {
  const e = email ? email.toLowerCase().trim() : "";
  const p = phone ? phone.trim() : "";
  return e || p; // email preferred, else phone
}

async function uploadCsvAndSchedule(req, res) {
  try {
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "CSV file is required" });
    }

    const uploadTime = new Date();

    // Parse CSV using file path
    const duties = await parseCSVToFacultyDuties(req.file.path);

    if (!Array.isArray(duties) || duties.length === 0) {
      return res.status(400).json({ message: "No valid duties found in CSV" });
    }

    let inserted = 0;
    let updated = 0;

    for (const dutyData of duties) {
      const facultyKey = generateFacultyKey(dutyData.facultyEmail, dutyData.facultyPhone);
      dutyData.facultyKey = facultyKey; // ensure stored

      const existing = await FacultyDuty.findOne({
        facultyKey,
        dutyDate: dutyData.dutyDate,
        session: dutyData.session,
      });

      if (existing) {
        await FacultyDuty.updateOne({ _id: existing._id }, dutyData);
        updated++;

        await sendNotificationForDuty(existing, "info", null, true);

        const cfg = computeReminderTimes(existing.dutyDate, uploadTime);
        scheduleRemindersForDuty(existing, cfg);
      } else {
        const created = await FacultyDuty.create({
          ...dutyData,
          uploadTime,
        });
        inserted++;

        await sendNotificationForDuty(created, "info", null, true);

        const cfg = computeReminderTimes(created.dutyDate, uploadTime);
        scheduleRemindersForDuty(created, cfg);
      }
    }

    return res.status(200).json({
      message: "Upload completed",
      summary: { inserted, updated },
      savedFile: req.file.filename,
    });

  } catch (err) {
    console.error("❌ uploadCsvAndSchedule error:", err);
    return res.status(500).json({
      message: "Internal server error",
      error: err.message,
    });
  }
}

module.exports = { uploadCsvAndSchedule };
