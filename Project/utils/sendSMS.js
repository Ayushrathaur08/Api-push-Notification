const twilio = require("twilio");
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

const sendSMS = async (phone, otp) => {
  if (phone === process.env.TWILIO_PHONE_NUMBER) {
    throw new Error("Receiver number cannot be the same as sender number");
  }

  try {
    const message = await client.messages.create({
      body: `Your OTP is ${otp}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
    console.log("SMS sent successfully:", message.sid);
  } catch (error) {
    console.error("Twilio SMS Error:", error.message, error.code, error.moreInfo);
    throw new Error("Failed to send SMS");
  }
};

module.exports = sendSMS;
