const User = require('../models/user.js');
const Company = require('../models/company.js');
const PasswordReset = require('../models/passwordReset.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Validate password rules (min 8 chars, uppercase, lowercase, number)
const validatePasswordStrength = (password) => {
    if (!password || password.length < 8) return false;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return hasUpper && hasLower && hasNumber;
};

// REGISTER
const registeruser = async (req, res) => {
    try {
        const { name, email, password, role, phone, designation, companyName } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            });
        }

        const existinguser = await User.findOne({ email: email.toLowerCase().trim() });

        if (existinguser) {
            return res.status(400).json({
                message: "An account with this email already exists"
            });
        }

        const hashedpassword = await bcrypt.hash(password, 10);
        const assignedRole = role === 'recruiter' ? 'recruiter' : 'jobseeker';

        const newUser = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashedpassword,
            role: assignedRole,
            phone: phone ? phone.trim() : '',
            designation: designation ? designation.trim() : '',
            companyName: companyName ? companyName.trim() : ''
        });

        // If recruiter, automatically initialize a company record if companyName provided
        if (assignedRole === 'recruiter' && companyName) {
            const company = await Company.create({
                name: companyName.trim(),
                recruiter: newUser._id,
                contactEmail: email.toLowerCase().trim(),
                contactPhone: phone ? phone.trim() : ''
            });
            newUser.company = company._id;
            await newUser.save();
        }

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                companyName: newUser.companyName,
                onboardingCompleted: newUser.onboardingCompleted
            },
            token: token
        });
    } catch (error) {
        console.error("Register error:", error);
        if (error.code === 11000) {
            return res.status(400).json({ message: "An account with this email already exists" });
        }
        return res.status(500).json({ message: "Server error. Please try again." });
    }
};

// LOGIN
const loginuser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const availableuser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!availableuser) {
            return res.status(400).json({
                message: "No account found with this email"
            });
        }

        const ispasswordcorrect = await bcrypt.compare(
            password,
            availableuser.password
        );

        if (!ispasswordcorrect) {
            return res.status(400).json({
                message: "Incorrect password. Please try again."
            });
        }

        const token = jwt.sign(
            { id: availableuser._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: availableuser._id,
                name: availableuser.name,
                email: availableuser.email,
                role: availableuser.role,
                companyName: availableuser.companyName,
                company: availableuser.company,
                onboardingCompleted: availableuser.onboardingCompleted,
                resumeUrl: availableuser.resumeUrl,
                resumeName: availableuser.resumeName
            },
            token: token
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Server error. Please try again." });
    }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Please enter your email address" });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (!user) {
            // For security, don't leak whether email exists
            return res.status(200).json({
                message: "If an account with that email exists, a password reset link has been generated."
            });
        }

        // Invalidate old tokens for this email
        await PasswordReset.deleteMany({ email: user.email });

        // Generate cryptographically secure token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

        await PasswordReset.create({
            email: user.email,
            token: resetToken,
            expiresAt
        });

        // We return the resetToken in response so user can directly click the link or paste the token on localhost
        return res.status(200).json({
            message: "Password reset instructions sent. Token expires in 15 minutes.",
            resetToken, // Provided directly for immediate development & testing
            resetUrl: `/reset-password?token=${resetToken}`
        });
    } catch (error) {
        console.error("Forgot password error:", error);
        return res.status(500).json({ message: "Server error while requesting password reset" });
    }
};

// VERIFY RESET TOKEN
const verifyResetToken = async (req, res) => {
    try {
        const { token } = req.params;

        const record = await PasswordReset.findOne({
            token,
            used: false,
            expiresAt: { $gt: new Date() }
        });

        if (!record) {
            return res.status(400).json({
                valid: false,
                message: "This password reset link is invalid or has expired."
            });
        }

        return res.status(200).json({
            valid: true,
            email: record.email
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error checking token" });
    }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters long" });
        }

        const resetRecord = await PasswordReset.findOne({
            token,
            used: false,
            expiresAt: { $gt: new Date() }
        });

        if (!resetRecord) {
            return res.status(400).json({
                message: "This reset token is invalid, already used, or expired (15-min limit)."
            });
        }

        const user = await User.findOne({ email: resetRecord.email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        // Mark single-use token as used
        resetRecord.used = true;
        await resetRecord.save();

        return res.status(200).json({
            message: "Password has been successfully reset! You can now log in with your new password."
        });
    } catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({ message: "Server error while resetting password" });
    }
};

// GET CURRENT LOGGED-IN USER
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                city: user.city,
                designation: user.designation,
                companyName: user.companyName,
                company: user.company,
                onboardingCompleted: user.onboardingCompleted,
                resumeUrl: user.resumeUrl,
                resumeName: user.resumeName,
                profilePicture: user.profilePicture
            }
        });
    } catch (error) {
        console.error("GetMe error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    registeruser,
    loginuser,
    forgotPassword,
    verifyResetToken,
    resetPassword,
    getMe
};