const mongoose = require("mongoose");

const NotificationLogSchema = new mongoose.Schema(
  {
    duty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FacultyDuty",
      required: true,
    },
    channel: {
      type: String,
      enum: ["email", "sms"],
      required: true,
    },
    type: {
      type: String,
      enum: ["info", "day_before", "one_hour_before"],
      required: true,
    },
    status: {
      type: String,
      enum: ["success", "failed"],
      default: "success",
    },
    errorMessage: { type: String },

    // Optional: when this notification was **intended** to fire (for reminders)
    scheduledFor: { type: Date },

    sentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

NotificationLogSchema.index({ duty: 1, type: 1, channel: 1 });

module.exports = mongoose.model("NotificationLog", NotificationLogSchema);
