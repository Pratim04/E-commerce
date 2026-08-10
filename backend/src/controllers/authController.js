const User = require("../models/User");
const CouponClaim = require("../models/CouponClaim");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// ── Helper: generate JWT ─────────────────────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ── Helper: attach any welcome-popup coupon claims (made as a guest) to this
// user's account, matched by email. Safe to call on every login/verify —
// it's a no-op once claims are already linked. ────────────────────────────────
const linkCouponClaims = async (user) => {
  try {
    await CouponClaim.updateMany(
      { email: user.email.toLowerCase(), user: null },
      { user: user._id }
    );
  } catch (error) {
    console.error("Failed to link coupon claims:", error);
  }
};

// ── SIGNUP ───────────────────────────────────────────────────────────────────
// ── SIGNUP ───────────────────────────────────────────────────────────────────
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({ message: "Email already registered. Please log in." });
    }

    let user;
    if (existingUser && !existingUser.isVerified) {
      // Account exists but was never verified — update it and resend a code
      existingUser.name = name;
      const bcrypt = require("bcryptjs");
      existingUser.password = password; // pre-save hook will hash this
      user = existingUser;
    } else {
      user = await User.create({ name, email, password });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = crypto.createHash("sha256").update(otp).digest("hex");
    user.otpExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    await transporter.sendMail({
      from: `"Retroriwaaz" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Your Retroriwaaz verification code",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
          <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;">Retroriwaaz</p>
          <h2 style="margin:8px 0 16px;">Verify Your Email</h2>
          <p style="color:#9A9070;font-size:14px;">Welcome, ${user.name}! Enter this code to verify your account. It expires in <strong style="color:#F0EBE0;">10 minutes</strong>.</p>
          <p style="font-size:32px;letter-spacing:0.3em;font-weight:700;color:#C9A84C;margin:20px 0;">${otp}</p>
        </div>
      `,
    });

    res.status(201).json({
      message: "Account created! Enter the code we emailed you to verify your account.",
      email: user.email,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error. Please try again.", error: error.message });
  }
};

// ── LOGIN ────────────────────────────────────────────────────────────────────
// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "No account found with this email." });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password. Please try again." });
    }

    // Local accounts must verify their email via OTP before logging in.
    // Google accounts are marked isVerified on creation, so this never
    // blocks them.
    if (!user.isVerified) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = crypto.createHash("sha256").update(otp).digest("hex");
      user.otpExpire = Date.now() + 10 * 60 * 1000;
      await user.save();

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      });
      await transporter.sendMail({
        from: `"Retroriwaaz" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: "Your Retroriwaaz verification code",
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
            <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;">Retroriwaaz</p>
            <h2 style="margin:8px 0 16px;">Verify Your Email</h2>
            <p style="color:#9A9070;font-size:14px;">Enter this code to verify your account. It expires in <strong style="color:#F0EBE0;">10 minutes</strong>.</p>
            <p style="font-size:32px;letter-spacing:0.3em;font-weight:700;color:#C9A84C;margin:20px 0;">${otp}</p>
          </div>
        `,
      });

      return res.status(403).json({
        message: "Please verify your email to continue. We've sent a new code to your inbox.",
        requiresVerification: true,
        email: user.email,
      });
    }

    await linkCouponClaims(user);

    res.json({
      message: "Logged in successfully",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error. Please try again." });
  }
};

// ── FORGOT PASSWORD ──────────────────────────────────────────────────────────
// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists or not (security best practice)
      return res.json({ message: "If that email exists, a reset link has been sent." });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    // Reset URL — points at the frontend's reset-password page
    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password/${resetToken}`;

    // Send email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Retroriwaaz" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Reset your Retroriwaaz password",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
          <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;">Retroriwaaz</p>
          <h2 style="margin:8px 0 16px;">Reset Your Password</h2>
          <p style="color:#9A9070;font-size:14px;line-height:1.6;">Click the button below to reset your password. This link is valid for <strong style="color:#F0EBE0;">15 minutes</strong>.</p>
          <a href="${resetUrl}" style="display:inline-block;margin:20px 0;padding:12px 28px;background:#C0202A;color:#fff;text-decoration:none;border-radius:4px;font-weight:700;font-size:13px;">
            Reset Password
          </a>
          <p style="color:#4A4535;font-size:12px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    res.json({ message: "If that email exists, a reset link has been sent." });
  } catch (error) {
    res.status(500).json({ message: "Could not send email. Please try again.",error : error.message});
  }
};

// ── RESET PASSWORD ───────────────────────────────────────────────────────────
// POST /api/auth/reset-password/:token
const resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Reset link is invalid or has expired." });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({
      message: "Password reset successful. You can now log in.",
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error. Please try again." });
  }
};

// ── VERIFY OTP ───────────────────────────────────────────────────────────────
// POST /api/auth/verify-otp
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    const user = await User.findOne({
      email,
      otp: hashedOtp,
      otpExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    await linkCouponClaims(user);

    res.json({
      message: "Email verified successfully!",
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, isVerified: true, authProvider: user.authProvider },
  });
  } catch (error) {
    console.error("Verify OTP error:", error); // ADD THIS LINE
    res.status(500).json({ message: "Server error. Please try again." });
  }
};

// ── RESEND OTP ───────────────────────────────────────────────────────────────
// POST /api/auth/resend-otp
const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No account found with this email." });
    if (user.isVerified) return res.status(400).json({ message: "Account already verified." });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = crypto.createHash("sha256").update(otp).digest("hex");
    user.otpExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({
      from: `"Retroriwaaz" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Your new Retroriwaaz verification code",
      html: `<p style="font-size:32px;letter-spacing:0.3em;font-weight:700;">${otp}</p>`,
    });

    res.json({ message: "A new code has been sent." });
  } catch (error) {
    console.error("Resend OTP error:", error); // ADD THIS LINE
    res.status(500).json({ message: "Server error. Please try again." });
  }
};
const googleAuth = async (req, res) => {
  try {
    const { access_token } = req.body;
    if (!access_token) return res.status(400).json({ message: "No access token provided." });

    // Fetch user info from Google using the access token
    const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    const { name, email, sub: googleId } = await response.json();

    if (!email) return res.status(401).json({ message: "Google authentication failed." });

    let user = await User.findOne({ email });
    if (user) {
      user.isVerified = true;
      await user.save();
    } else {
      user = await User.create({
        name,
        email,
        password: null,
        isVerified: true,
        authProvider: "google",
      });
    }

    await linkCouponClaims(user);

    res.json({
      message: "Google login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: true,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(401).json({ message: "Google authentication failed." });
  }
};
module.exports = { signup, login, forgotPassword, resetPassword, verifyOtp, resendOtp, googleAuth };