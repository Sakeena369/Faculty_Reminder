const express = require("express");
const NotificationLog = require("../models/NotificationLog");

const router = express.Router();

/**
 * GET /api/logs
 * Fetch notification logs
 */
router.get("/", async (req, res) => {
  try {
    const logs = await NotificationLog.find()
      .sort({ sentAt: -1 })
      .limit(300)
      .lean();

    res.status(200).json({ logs });
  } catch (error) {
    console.error("❌ Fetch logs error:", error);
    res.status(500).json({ message: "Failed to fetch logs" });
  }
});

module.exports = router;
