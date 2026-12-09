const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db_pool');
const verifyAdmin = require('../middleware/adminAuth');

// ===== ADMIN LOGIN =====
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Admin not found' });
    }
    const admin = result.rows[0];
    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid password' });
    }
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role, isAdmin: true },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ message: 'Admin login successful', token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== GET ALL USERS =====
router.get('/users', verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, phone, status, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== EDIT USER DETAILS (Name, Email, Phone) =====
router.put('/users/:id', verifyAdmin, async (req, res) => {
  try {
    const { full_name, email, phone } = req.body;
    const result = await pool.query(
      `UPDATE users SET full_name = $1, email = $2, phone = $3
       WHERE id = $4 RETURNING id, full_name, email, phone, status, created_at`,
      [full_name, email, phone, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Ye email pehle se kisi aur account mein hai' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ===== SUSPEND / ACTIVATE USER =====
router.put('/users/:id/status', verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const result = await pool.query(
      'UPDATE users SET status = $1 WHERE id = $2 RETURNING id, full_name, status',
      [status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== DELETE USER =====
router.delete('/users/:id', verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== GET ALL VEHICLES + QR STATUS =====
router.get('/vehicles', verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.*, u.full_name AS owner_name, u.email AS owner_email,
              q.id AS qr_id, q.qr_token, q.status AS qr_status, q.scan_count
       FROM vehicles v
       JOIN users u ON v.user_id = u.id
       LEFT JOIN qr_tags q ON q.vehicle_id = v.id
       ORDER BY v.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== ACTIVATE / DEACTIVATE QR TAG =====
router.put('/qr/:id/status', verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const result = await pool.query(
      'UPDATE qr_tags SET status = $1 WHERE id = $2 RETURNING id, qr_token, status',
      [status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'QR tag not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== DASHBOARD STATS =====
router.get('/stats', verifyAdmin, async (req, res) => {
  try {
    const users = await pool.query('SELECT COUNT(*) FROM users');
    const vehicles = await pool.query('SELECT COUNT(*) FROM vehicles');
    const qrTags = await pool.query('SELECT COUNT(*) FROM qr_tags');
    const totalScans = await pool.query('SELECT COALESCE(SUM(scan_count), 0) AS total FROM qr_tags');
    res.json({
      totalUsers: parseInt(users.rows[0].count),
      totalVehicles: parseInt(vehicles.rows[0].count),
      totalQrTags: parseInt(qrTags.rows[0].count),
      totalScans: parseInt(totalScans.rows[0].total)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== SCANS TREND (pichle 7 din, live data) =====
router.get('/scans-trend', verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        TO_CHAR(d::date, 'Mon DD') AS date,
        COALESCE(COUNT(s.id), 0)::int AS count
      FROM generate_series(
        CURRENT_DATE - INTERVAL '6 days',
        CURRENT_DATE,
        INTERVAL '1 day'
      ) AS d
      LEFT JOIN scan_logs s ON DATE(s.scanned_at) = d::date
      GROUP BY d
      ORDER BY d
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;