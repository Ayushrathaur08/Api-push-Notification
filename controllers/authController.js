const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User.js");
const sendEmail = require("../utils/sendEmail");
const sendSMS = require("../utils/sendSMS");
const useragent = require("express-useragent");

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.signup = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (password !== confirmPassword)
      return res.status(400).json({ message: "Passwords do not match" });

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const emailOtp = generateOTP();
    const smsOtp = generateOTP();

    user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      emailOtp,
      smsOtp,
      emailOtpExpires: Date.now() + 300000,
      smsOtpExpires: Date.now() + 300000,
    });
    await user.save();

    await sendEmail(email, "Email OTP Verification", `Your Email OTP is ${emailOtp}`);
    try { await sendSMS(phone, smsOtp); } 
    catch (e) { console.error("SMS sending failed:", e.message); }

    res.status(201).json({ message: "OTP sent to Email and Phone" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.emailOtp !== otp || user.emailOtpExpires < Date.now())
      return res.status(400).json({ message: "Invalid or expired Email OTP" });

    user.emailVerified = true;
    user.emailOtp = null;
    user.emailOtpExpires = null;
    await user.save();

    res.status(200).json({ message: "Email verified successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.verifySMSOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const user = await User.findOne({ phone });

    if (!user || user.smsOtp !== otp || user.smsOtpExpires < Date.now())
      return res.status(400).json({ message: "Invalid or expired SMS OTP" });

    user.phoneVerified = true;
    user.smsOtp = null;
    user.smsOtpExpires = null;
    await user.save();

    res.status(200).json({ message: "Phone number verified successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    if (!user.emailVerified || !user.phoneVerified)
      return res.status(400).json({ message: "User not fully verified" });

    // Capture device info
    const source = req.headers['user-agent'];
    const ua = useragent.parse(source);
    const ip = req.ip || req.connection.remoteAddress;

    user.logins.push({
      ip,
      os: ua.os,
      browser: ua.browser,
      platform: ua.platform
    });
    await user.save();

    // Send login success email
    const message = `
      <h3>Hello ${user.name},</h3>
      <p><br>Your account has been successfully logged in.</p>
      <p><b>IP Address:</b> ${ip}</p>
      <br><b>OS:</b> ${ua.os}
      <br><b>Browser:</b> ${ua.browser}
      <br><b>Platform:</b> ${ua.platform}
      <br><br>If this wasn't you, please reset your password immediately.
    `;
    await sendEmail(user.email, "Login Successful", message);

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.status(200).json("User login Successfully",{ token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
