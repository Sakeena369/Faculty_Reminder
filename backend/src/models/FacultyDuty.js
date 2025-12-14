const mongoose = require("mongoose");

const FacultyDutySchema = new mongoose.Schema(
  {
    facultyKey: { type: String, required: true }, // lower(email) or phone

    facultyName: { type: String, required: true },
    facultyEmail: { type: String },
    facultyPhone: { type: String },
    branch: { type: String },

    rawDateSession: { type: String, required: true }, // e.g. "17-11-25_M"
    dutyDate: { type: Date, required: true },
    session: { type: String, enum: ["M", "A"], required: true },
    dutyType: { type: String, enum: ["IN", "R"], required: true }, // Invigilation / Relieving

    uploadTime: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One unique duty per faculty per date+session
FacultyDutySchema.index(
  { facultyKey: 1, dutyDate: 1, session: 1 },
  { unique: true }
);

// Performance optimization
FacultyDutySchema.index({ facultyEmail: 1 });
FacultyDutySchema.index({ facultyPhone: 1 });

module.exports = mongoose.model("FacultyDuty", FacultyDutySchema);
