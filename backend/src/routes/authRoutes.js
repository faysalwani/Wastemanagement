const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    success: false,
    error: { code: 429, message: 'Too many authentication attempts. Please wait 15 minutes and try again.' },
  },
});

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    success: false,
    error: { code: 429, message: 'Too many OTP requests. Please wait before requesting another code.' },
  },
});
const {
  initiateRegistration,
  verifyRegistration,
  loginCitizen,
  verifyMonthlyOtp,
  sendStaffOtp,
  verifyStaffOtp,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  checkEmail,
  // Adapters
  registerDirect,
  loginDirect,
  sendOtpUniversal,
  verifyOtpUniversal,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Primary Citizen Registration Pipeline (Initiate -> OTP Verify -> Citizen)
router.post('/register/initiate', otpLimiter, initiateRegistration);
router.post('/register/verify', authLimiter, verifyRegistration);

// Primary Citizen Login (Email + Password + Monthly OTP)
router.post('/login-citizen', authLimiter, loginCitizen);
router.post('/verify-monthly-otp', authLimiter, verifyMonthlyOtp);

// Primary Staff (Driver / Admin / Super Admin) Login (OTP Only — No Passwords)
router.post('/send-staff-otp', otpLimiter, sendStaffOtp);
router.post('/verify-staff-otp', authLimiter, verifyStaffOtp);

// Citizen Password Recovery
router.post('/forgot-password', otpLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);

// Backward-Compatible API Adapters
router.post('/register', authLimiter, registerDirect);
router.post('/login', authLimiter, loginDirect);
router.post('/send-otp', otpLimiter, sendOtpUniversal);
router.post('/verify-otp', authLimiter, verifyOtpUniversal);
router.get('/admin-check', protect, authorize('ADMIN'), (req, res) => {
  res.status(200).json({ success: true, message: 'Admin access granted.' });
});

// Profile & Utilities
router.get('/check-email', checkEmail);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;
