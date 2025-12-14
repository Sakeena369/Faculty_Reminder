// src/services/schedulerService.js
const dayjs = require("dayjs");
const NotificationLog = require("../models/NotificationLog");
const { sendEmail } = require("./emailService");
const { sendWhatsApp } = require("./whatsappService");
const { toIST } = require("../utils/timeUtils");

/** Schedule a future notification using setTimeout */
function scheduleJob(runAt, fn) {
  const delay = runAt.getTime() - Date.now();

  if (delay <= 0) {
    fn();
    return;
  }

  console.log(
    "⏳ Job scheduled at (UTC):",
    runAt.toISOString(),
    "| IST:",
    toIST(runAt).format("DD-MM-YYYY HH:mm")
  );

  setTimeout(fn, delay);
}

/** Send Email + SMS notification */
async function sendNotificationForDuty(
  duty,
  type,
  scheduledFor = null,
  skipIfAlreadySent = false
) {
  // Skip duplicate initial info notification
  if (skipIfAlreadySent && type === "info") {
    const exists = await NotificationLog.exists({
      duty: duty._id,
      type: "info",
      channel: "sms",
    });

    if (exists) {
      console.log(`🔁 Skipping duplicate INFO notification for ${duty.facultyName}`);
      return;
    }
  }

  const dutyTimeStr = dayjs(duty.dutyDate).format("DD-MM-YYYY HH:mm");

  // 📌 HTML body to reduce spam classification
  const htmlContent = `
  <div style="font-family:Arial, sans-serif; color:#222; line-height:1.5;">
    <h2 style="color:#2c3e50;">📌 Exam Duty Reminder</h2>

    <p>Dear <strong>${duty.facultyName}</strong>,</p>

    <p>This is a reminder for your upcoming examination duty. Please find the details below:</p>

    <table cellpadding="6" style="border-collapse:collapse;">
      <tr><td><strong>Date:</strong></td><td>${dutyTimeStr}</td></tr>
      <tr><td><strong>Session:</strong></td><td>${
        duty.session === "M"
          ? "Morning (9:30 AM - 12:30 PM)"
          : "Afternoon (2:00 PM - 5:00 PM)"
      }</td></tr>
      <tr><td><strong>Duty Type:</strong></td><td>${
        duty.dutyType === "IN" ? "Invigilation" : "Relieving"
      }</td></tr>
    </table>

    <p>Please ensure that you arrive at least <strong>15 minutes</strong> before the session starts.</p>

    <br/>
    <p style="font-size:13px;color:#555;">
      Regards,<br/>
      Exam Coordination Cell<br/>
      Sir M Visvesvaraya Institute of technology<br/>
      📞 +91 080-28467081 &nbsp;|&nbsp; 🌐 info@sirmvit.edu
    </p>

    <hr style="border:0;border-top:1px solid #ddd;margin:20px 0;" />

    <p style="font-size:11px;color:#888;">
      You are receiving this email because you have been assigned exam duty.
      If you believe this was a mistake, please contact the exam cell administrator.
    </p>
  </div>
  `.trim();

  const subjectMap = {
    info: "Exam Duty Schedule Information",
    day_before: "Reminder: Exam Duty Tomorrow",
    one_hour_before: "Reminder: Exam Duty in 1 Hour",
  };

  const subject = subjectMap[type] || "Exam Duty Reminder";

  // 📧 EMAIL
  let emailStatus = "success",
    emailError = null;

  try {
    await sendEmail({
      to: duty.facultyEmail,
      subject,
      html: htmlContent,
    });
  } catch (err) {
    emailStatus = "failed";
    emailError = err.message;
  }

  await NotificationLog.create({
    duty: duty._id,
    channel: "email",
    type,
    status: emailStatus,
    errorMessage: emailError,
    scheduledFor,
    sentAt: new Date(),
  });

  // 📩 SMS (Twilio)
  if (duty.facultyPhone) {
    let smsStatus = "success",
      smsError = null;

    try {
      await sendWhatsApp({
        to: duty.facultyPhone,
        text: `Exam Duty Reminder\nDate: ${dutyTimeStr}\nSession: ${
          duty.session === "M" ? "Morning" : "Afternoon"
        }\nDuty: ${duty.dutyType === "IN" ? "Invigilation" : "Relieving"}`,
      });
      console.log("💬 SMS sent →", duty.facultyPhone);
    } catch (err) {
      smsStatus = "failed";
      smsError = err.message;
      console.error("❌ SMS failed:", smsError);
    }

    await NotificationLog.create({
      duty: duty._id,
      channel: "sms",
      type,
      status: smsStatus,
      errorMessage: smsError,
      scheduledFor,
      sentAt: new Date(),
    });
  }
}

/** Schedules Day-Before and One-Hour reminders */
function scheduleRemindersForDuty(duty, cfg) {
  const now = new Date();

  if (cfg.scheduleDayBefore6pm && cfg.dayBeforeAt6pm > now) {
    scheduleJob(cfg.dayBeforeAt6pm, () =>
      sendNotificationForDuty(duty, "day_before", cfg.dayBeforeAt6pm)
    );
  }

  if (cfg.scheduleOneHourBefore && cfg.oneHourBefore > now) {
    scheduleJob(cfg.oneHourBefore, () =>
      sendNotificationForDuty(duty, "one_hour_before", cfg.oneHourBefore)
    );
  }
}

/** Reschedule pending reminders on server start */
async function rescheduleAllFutureDuties(FacultyDuty, computeReminderTimes) {
  const now = new Date();

  const duties = await FacultyDuty.find({
    dutyDate: { $gt: now },
  });

  console.log(`🔁 Found ${duties.length} future duties to reschedule`);

  for (const duty of duties) {
    const cfg = computeReminderTimes(duty.dutyDate, duty.uploadTime);
    scheduleRemindersForDuty(duty, cfg);
  }
}

module.exports = {
  sendNotificationForDuty,
  scheduleRemindersForDuty,
  rescheduleAllFutureDuties,
};
