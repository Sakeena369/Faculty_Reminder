const express = require("express");
const FacultyDuty = require("../models/FacultyDuty");

const router = express.Router();

/**
 * GET /api/duties
 * Fetch all faculty duties
 */
router.get("/", async (req, res) => {
  try {
    const duties = await FacultyDuty.find()
      .sort({ dutyDate: 1 })
      .lean();

    res.status(200).json({ duties });
  } catch (error) {
    console.error("❌ Fetch duties error:", error);
    res.status(500).json({ message: "Failed to fetch duties" });
  }
});

module.exports = router;
