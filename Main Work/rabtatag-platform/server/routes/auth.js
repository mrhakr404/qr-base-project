const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../db_pool');
const verifyToken = require('../middleware/auth');
const { sendVerificationEmail, isValidEmailDomain } = require('../utils/email');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ===== REGISTER =====
router.post('/register', async (req, res) => {
  try {
    const { full_name, email, phone, password } = req.body;

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Email ka format sahi nahi hai' });
    }

    const domainOk = await isValidEmailDomain(email);
    if (!domainOk) {
      return res.status(400).json({ error: 'Ye email domain mail receive nahi karta — email dobara check karein' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Ye email pehle se registered hai' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, phone, password, email_verified, verification_token, verification_token_expires)
       VALUES ($1, $2, $3, $4, false, $5, $6) RETURNING id, full_name, email`,
      [full_name, email, phone, hashedPassword, verificationToken, tokenExpires]
    );

    try {
      await sendVerificationEmail(email, full_name, verificationToken);
    } catch (mailErr) {
      console.error('Email send failed:', mailErr.message);
      return res.status(201).json({
        message: 'Account ban gaya, lekin verification email bhejne mein masla hua. "Resend" try karein.',
        user: result.rows[0],
        emailSent: false,
      });
    }

    res.status(201).json({
      message: 'Registered! Apna inbox check karein.',
      user: result.rows[0],
      emailSent: true,
    });
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Ye email pehle se registered hai' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ===== VERIFY EMAIL =====
router.get('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const result = await pool.query(
      'SELECT id, email_verified, verification_token_expires FROM users WHERE verification_token = $1',
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Ye link invalid hai ya already use ho chuka hai' });
    }

    const user = result.rows[0];

    if (user.email_verified) {
      return res.json({ message: 'Email pehle se verified hai', alreadyVerified: true });
    }

    if (new Date(user.verification_token_expires) < new Date()) {
      return res.status(400).json({ error: 'Ye link expire ho chuka hai', expired: true });
    }

    await pool.query(
      'UPDATE users SET email_verified = true, verification_token = NULL, verification_token_expires = NULL WHERE id = $1',
      [user.id]
    );

    res.json({ message: 'Email verify ho gaya! Ab login kar sakte hain.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== RESEND VERIFICATION =====
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    const result = await pool.query(
      'SELECT id, full_name, email_verified FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Is email se koi account nahi mila' });
    }

    const user = result.rows[0];
    if (user.email_verified) {
      return res.status(400).json({ error: 'Ye email already verified hai — seedha login karein' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await pool.query(
      'UPDATE users SET verification_token = $1, verification_token_expires = $2 WHERE id = $3',
      [verificationToken, tokenExpires, user.id]
    );

    await sendVerificationEmail(email, user.full_name, verificationToken);

    res.json({ message: 'Verification email dobara bhej di gayi hai' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== LOGIN =====
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid password' });
    }

    if (!user.email_verified) {
      return res.status(403).json({ error: 'Pehle apna email verify karein', needsVerification: true });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({ message: 'Login successful', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ===== GET OWN PROFILE =====
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, phone, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== UPDATE OWN PROFILE (name & phone only) =====
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { full_name, phone } = req.body;
    const result = await pool.query(
      'UPDATE users SET full_name = $1, phone = $2 WHERE id = $3 RETURNING id, full_name, email, phone',
      [full_name, phone, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
