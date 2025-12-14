// src/services/emailService.js
const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.EMAIL_PASS);

async function sendEmail({ to, subject, text, html }) {
  const msg = {
    to,
    from: process.env.EMAIL_USER, 
    subject,
    html,
    text
  };

  try {
    await sgMail.send(msg);
    console.log(`📧 EMAIL → ${to} (${subject})`);
    return true;
  } catch (error) {
    console.error("❌ SendGrid Email Error:", error.response?.body || error.message);
    throw new Error(error.response?.body?.errors?.[0]?.message || "SendGrid email failed");
  }
}

module.exports = { sendEmail };
