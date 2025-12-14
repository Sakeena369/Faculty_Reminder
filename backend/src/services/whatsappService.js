// src/services/whatsappService.js
const twilio = require("twilio");
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH);

async function sendWhatsApp({ to, text }) {
  // Now sending SMS, NOT WhatsApp
  return await client.messages.create({
    from: process.env.TWILIO_PHONE_FROM, // Your Twilio SMS number (+1xxxx)
    to, // Must be in +91XXXXXXXXXX format
    body: text,
  });
}

module.exports = { sendWhatsApp };
