const OTPModel = require("../models/OTP");
const UserModel = require("../models/User");
const { SendOTPEmail } = require("../utils/email");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

async function RegisterController(req, res) {
    try {
        const { name, email, password, phone, role } = req.body;

        const isUserExists = await UserModel.findOne({ email: email });

        if (isUserExists) {
            return res.status(400).json({
                message: "User already exists with this email."
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await UserModel.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: role || 'user',
            isVerified: false
        });

        const otp = generateOTP();

        await OTPModel.findOneAndDelete({ email, action: 'account-verification' });
        await OTPModel.create({
            email,
            otp,
            action: 'account-verification'
        });

        try {
            await SendOTPEmail(email, otp, 'account-verification');
        } catch (emailErr) {
            console.error("Failed to send OTP email:", emailErr);
        }

        const token = jwt.sign({ id: user._id, email, name: user.name, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" });
        res.cookie("token", token, { httpOnly: true, sameSite: 'lax' });

        res.status(200).json({
            message: "Registration successful. OTP sent to your email.",
            email: user.email,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, isVerified: user.isVerified }
        });
    } catch (err) {
        console.error("RegisterController error:", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
}

async function LoginController(req, res) {
    try {
        const { email, password } = req.body;

        const isUserExists = await UserModel.findOne({ email });

        if (!isUserExists) {
            return res.status(400).json({
                message: "User does not exist. Invalid credentials."
            });
        }

        const checkPass = await bcrypt.compare(password, isUserExists.password);

        if (!checkPass) {
            return res.status(400).json({
                message: "Invalid credentials."
            });
        }

        const token = jwt.sign({ id: isUserExists._id, email: isUserExists.email, name: isUserExists.name, role: isUserExists.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" });
        res.cookie("token", token, { httpOnly: true, sameSite: 'lax' });

        if (!isUserExists.isVerified) {
            const otp = generateOTP();
            await OTPModel.findOneAndDelete({ email: isUserExists.email, action: "account-verification" });
            await OTPModel.create({
                email,
                otp,
                action: 'account-verification'
            });
            try {
                await SendOTPEmail(email, otp, 'account-verification');
            } catch (emailErr) {
                console.error("Failed to send OTP email:", emailErr);
            }
            return res.status(200).json({
                message: "Account not verified. OTP sent to your email. Please verify.",
                requiresVerification: true,
                email: isUserExists.email,
                user: { id: isUserExists._id, name: isUserExists.name, email: isUserExists.email, role: isUserExists.role, isVerified: false }
            });
        }

        res.status(200).json({
            message: "Login successful.",
            user: { id: isUserExists._id, name: isUserExists.name, email: isUserExists.email, role: isUserExists.role, isVerified: true }
        });
    } catch (err) {
        console.error("LoginController error:", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
}

async function VerifyOTPController(req, res) {
    try {
        const { email, otp } = req.body;

        const validOTP = await OTPModel.findOne({ email: email, otp: otp, action: 'account-verification' });

        if (!validOTP) {
            return res.status(400).json({
                message: "Invalid OTP or Expired OTP."
            });
        }
        const user = await UserModel.findOneAndUpdate({ email: email }, { isVerified: true }, { new: true });

        await OTPModel.deleteOne({ _id: validOTP._id });

        return res.status(200).json({
            message: "User verified successfully",
            user: { id: user._id, name: user.name, email: user.email, role: user.role, isVerified: true }
        });
    } catch (err) {
        console.error("VerifyOTPController error:", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
}

async function GetMeController(req, res) {
    try {
        const user = await UserModel.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ user });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
}

async function LogoutController(req, res) {
    res.clearCookie("token");
    return res.status(200).json({ message: "Logged out successfully" });
}

module.exports = { RegisterController, LoginController, VerifyOTPController, GetMeController, LogoutController };