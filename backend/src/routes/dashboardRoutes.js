const express = require("express");
const FacultyDuty = require("../models/FacultyDuty");
const NotificationLog = require("../models/NotificationLog");

const router = express.Router();

/**
 * GET /api/dashboard/stats
 */
router.get("/stats", async (req, res) => {
  try {
    const totalDuties = await FacultyDuty.countDocuments();

    const sent = await NotificationLog.countDocuments({ status: "success" });
    const failed = await NotificationLog.countDocuments({ status: "failed" });

    const pending = Math.max(totalDuties - sent - failed, 0);

    res.json({
      totalDuties,
      notificationsSent: sent,
      pending,
      failed,
    });
  } catch (err) {
    console.error("❌ Dashboard stats error:", err);
    res.status(500).json({ message: "Failed to load dashboard stats" });
  }
});

module.exports = router;
