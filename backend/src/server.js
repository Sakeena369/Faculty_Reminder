require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const FacultyDuty = require("./models/FacultyDuty");
const { computeReminderTimes } = require("./utils/timeUtils");
const { rescheduleAllFutureDuties } = require("./services/schedulerService");
const uploadRoutes = require("./routes/uploadRoutes");
const { sendEmail } = require("./services/emailService");
const dutyRoutes = require("./routes/dutyRoutes");
const logRoutes = require("./routes/logRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");



const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/upload/", uploadRoutes);
app.use("/api/duties", dutyRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/dashboard", dashboardRoutes);


app.get("/", (req, res) => res.send("Faculty Reminder Backend Running 🚀"));

const PORT = process.env.PORT || 4000;

async function start() {
  await connectDB();
  await rescheduleAllFutureDuties(FacultyDuty, computeReminderTimes);
  const { sendWhatsApp } = require("./services/whatsappService");

app.get("/test/wa", async (req, res) => {
  try {
    await sendWhatsApp({
      to: process.env.TEST_WA_NUMBER,  // must be whatsapp:+91...
      text: "SMS test message 🚀",
    });
    res.send("WhatsApp sent successfully!");
  } catch (err) {
    console.error("WhatsApp test error:", err);
    res.status(500).send(err.message);
  }
});

app.get("/test/email", async (req, res) => {
  try {
    await sendEmail({
      to: "syedsakeena369@gmail.com",
      subject: "Faculty Reminder Email Test",
      text: "This is a test email from the Faculty Reminder System.",
    });
    res.send("Email sent!");
  } catch (e) {
    res.status(500).send(e.message);
  }
});



  app.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));
}

start();
