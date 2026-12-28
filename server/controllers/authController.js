const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const transporter = require('../config/mailer');
require('dotenv').config();

const NAME_REGEX = /^[A-Za-z]{2,100}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[A-Za-z0-9_]{3,100}$/;
const HEX_TOKEN_REGEX = /^[a-f0-9]{64}$/i;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Register
exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, username, password } = req.body;

        if (
            typeof firstName !== 'string' ||
            typeof lastName !== 'string' ||
            typeof email !== 'string' ||
            typeof username !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        const trimmedFirstName = firstName.trim();
        const trimmedLastName = lastName.trim();
        const trimmedEmail = email.trim();
        const trimmedUsername = username.trim();
        const trimmedPassword = password.trim();

        if (!trimmedFirstName || !trimmedLastName || !trimmedEmail || !trimmedUsername || !trimmedPassword) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        if (!NAME_REGEX.test(trimmedFirstName)) {
            return res.status(400).json({ error: 'First name must contain only letters (2-100 characters).' });
        }

        if (!NAME_REGEX.test(trimmedLastName)) {
            return res.status(400).json({ error: 'Last name must contain only letters (2-100 characters).' });
        }

        if (trimmedEmail.length > 255 || !EMAIL_REGEX.test(trimmedEmail)) {
            return res.status(400).json({ error: 'Invalid email format.' });
        }

        if (!USERNAME_REGEX.test(trimmedUsername)) {
            return res.status(400).json({ error: 'Username must be alphanumeric or underscores (3-100 characters).' });
        }

        if (trimmedPassword.length < MIN_PASSWORD_LENGTH || trimmedPassword.length > MAX_PASSWORD_LENGTH) {
            return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
        }

        const [existingEmail] = await pool.query(
            'SELECT id FROM users WHERE email = ?', [trimmedEmail]
        );
        if (existingEmail.length > 0) {
            return res.status(409).json({ error: 'Email is already taken.' });
        }

        const [existingUsername] = await pool.query(
            'SELECT id FROM users WHERE username = ?', [trimmedUsername]
        );
        if (existingUsername.length > 0) {
            return res.status(409).json({ error: 'Username is already taken.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(trimmedPassword, salt);

        const uid = crypto.randomUUID();
        const verificationToken = crypto.randomBytes(32).toString('hex');

        await pool.query(
            `INSERT INTO users (uid, first_name, last_name, email, username, password, is_verified, verification_token) 
             VALUES (?, ?, ?, ?, ?, ?, false, ?)`,
            [uid, trimmedFirstName, trimmedLastName, trimmedEmail, trimmedUsername, hashedPassword, verificationToken]
        );

        // Send verification email
        const baseURL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
        const verifyURL = `${baseURL}/api/auth/verify/${verificationToken}`;
        const safeFirstName = escapeHtml(trimmedFirstName);

        await transporter.emails.send({
            // ใช้ onboarding@resend.dev ได้สำหรับทดสอบ
            // ถ้าจะใช้อีเมลตัวเอง ต้อง verify domain ใน Resend ก่อน
            from: 'JobTracker <onboarding@resend.dev>',
            to: trimmedEmail,
            subject: 'Verify your email - JobTracker',
            html: `
                <h2>Welcome to JobTracker!</h2>
                <p>Hi ${safeFirstName},</p>
                <p>Click the button below to verify your email:</p>
                <a href="${verifyURL}" style="
                    display: inline-block;
                    padding: 12px 24px;
                    background-color: #4CAF50;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    font-size: 16px;
                ">Verify Email</a>
                <p>Or copy this link: ${verifyURL}</p>
            `
        });

        res.status(201).json({
            message: 'Registration successful! Please check your email to verify your account.'
        });

    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

// Verify Email
exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        if (typeof token !== 'string' || !HEX_TOKEN_REGEX.test(token)) {
            return res.status(400).send('<h2>❌ Invalid or expired verification link.</h2>');
        }

        const [users] = await pool.query(
            'SELECT id FROM users WHERE verification_token = ?', [token]
        );

        if (users.length === 0) {
            return res.status(400).send('<h2>❌ Invalid or expired verification link.</h2>');
        }

        await pool.query(
            'UPDATE users SET is_verified = true, verification_token = NULL WHERE verification_token = ?',
            [token]
        );

        res.send(`
            <h2>✅ Email verified successfully!</h2>
            <p>You can now <a href="/index.html">login here</a>.</p>
        `);

    } catch (err) {
        console.error('Verify error:', err);
        res.status(500).send('<h2>❌ Something went wrong.</h2>');
    }
};

// Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        if (trimmedEmail.length > 255 || password.length > MAX_PASSWORD_LENGTH) {
            return res.status(401).json({ error: 'Invalid email/username or password.' });
        }

        const [users] = await pool.query(
            'SELECT * FROM users WHERE email = ? OR username = ?',
            [trimmedEmail, trimmedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid email/username or password.' });
        }

        const user = users[0];

        // Check if email is verified
        if (!user.is_verified) {
            return res.status(403).json({ error: 'Please verify your email before logging in.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email/username or password.' });
        }

        const token = jwt.sign(
            { id: user.id, uid: user.uid, email: user.email, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful.',
            token,
            user: {
                uid: user.uid,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
                username: user.username
            }
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

// Forgot Password
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (typeof email !== 'string' || !email.trim()) {
            return res.status(400).json({ error: 'Email is required.' });
        }

        const trimmedEmail = email.trim();
        if (trimmedEmail.length > 255 || !EMAIL_REGEX.test(trimmedEmail)) {
            return res.status(400).json({ error: 'Invalid email format.' });
        }

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [trimmedEmail]);

        if (users.length === 0) {
            return res.json({ message: 'If that email exists, a reset link has been sent.' });
        }

        const user = users[0];
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetExpires = new Date(Date.now() + 60 * 60 * 1000);

        await pool.query(
            'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
            [resetToken, resetExpires, user.id]
        );

        const baseURL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
        const resetURL = `${baseURL}/reset-password.html?token=${resetToken}`;
        const safeFirstName = escapeHtml(user.first_name);

        await transporter.emails.send({
            from: 'JobTracker <onboarding@resend.dev>',
            to: trimmedEmail,
            subject: 'Reset your password - JobTracker',
            html: `
                <h2>Password Reset Request</h2>
                <p>Hi ${safeFirstName},</p>
                <p>Click the button below to reset your password. This link expires in 1 hour.</p>
                <a href="${resetURL}" style="
                    display: inline-block;
                    padding: 12px 24px;
                    background-color: #4CAF50;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    font-size: 16px;
                ">Reset Password</a>
                <p>Or copy this link: ${resetURL}</p>
                <p>If you didn't request this, you can ignore this email.</p>
            `
        });

        res.json({ message: 'If that email exists, a reset link has been sent.' });

    } catch (err) {
        console.error('ForgotPassword error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

// Reset Password
exports.resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        if (typeof token !== 'string' || typeof password !== 'string' || !token || !password) {
            return res.status(400).json({ error: 'Token and password are required.' });
        }

        const trimmedPassword = password.trim();
        if (!HEX_TOKEN_REGEX.test(token)) {
            return res.status(400).json({ error: 'Invalid or expired reset link.' });
        }

        if (trimmedPassword.length < MIN_PASSWORD_LENGTH || trimmedPassword.length > MAX_PASSWORD_LENGTH) {
            return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
        }

        const [users] = await pool.query(
            'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
            [token]
        );

        if (users.length === 0) {
            return res.status(400).json({ error: 'Invalid or expired reset link.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(trimmedPassword, salt);

        await pool.query(
            'UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
            [hashedPassword, users[0].id]
        );

        res.json({ message: 'Password reset successful. You can now log in.' });

    } catch (err) {
        console.error('ResetPassword error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

// Get current user
exports.getMe = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT uid, first_name, last_name, email, username FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const user = users[0];
        res.json({
            uid: user.uid,
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
            username: user.username
        });

    } catch (err) {
        console.error('GetMe error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};