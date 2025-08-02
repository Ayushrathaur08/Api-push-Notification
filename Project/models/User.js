const mongoose = require('mongoose');

const loginHistorySchema = new mongoose.Schema({
  ip: String,
  os: String,
  browser: String,
  platform: String,
  loginAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  emailOtp: String,
  smsOtp: String,
  emailOtpExpires: Date,
  smsOtpExpires: Date,
  logins: [loginHistorySchema]
});

module.exports = mongoose.model('User', userSchema);
