const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const crypto = require('crypto');
const pool = require('../db_pool');
const verifyToken = require('../middleware/auth');

// Generate QR for a vehicle (agar pehle se hai to wahi wapas bhejo)
router.post('/generate', verifyToken, async (req, res) => {
  try {
    const { vehicle_id } = req.body;

    const existing = await pool.query(
      'SELECT * FROM qr_tags WHERE vehicle_id = $1',
      [vehicle_id]
    );

    let token;

    if (existing.rows.length > 0) {
      token = existing.rows[0].qr_token;
    } else {
      token = crypto.randomBytes(4).toString('hex').toUpperCase();
      await pool.query(
        'INSERT INTO qr_tags (vehicle_id, qr_token) VALUES ($1, $2)',
        [vehicle_id, token]
      );
    }

    const scanUrl = `http://localhost:3000/t/${token}`;
    const qrImage = await QRCode.toDataURL(scanUrl);

    res.status(200).json({ token, scanUrl, qrImage });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUBLIC — Scan page ke liye (login required nahi)
router.get('/resolve/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const result = await pool.query(
      `SELECT v.vehicle_number, v.model, q.status, q.vehicle_id
       FROM qr_tags q JOIN vehicles v ON q.vehicle_id = v.id
       WHERE q.qr_token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'QR tag not found' });
    }

    if (result.rows[0].status !== 'active') {
      return res.status(403).json({ error: 'Ye QR tag deactivate ho chuka hai' });
    }

    const { vehicle_number, model, status, vehicle_id } = result.rows[0];

    // Scan count update karein
    await pool.query(
      'UPDATE qr_tags SET scan_count = scan_count + 1, last_scan = NOW() WHERE qr_token = $1',
      [token]
    );

    // Har scan ka individual record save karein (trend chart ke liye)
    await pool.query(
      'INSERT INTO scan_logs (qr_token, vehicle_id) VALUES ($1, $2)',
      [token, vehicle_id]
    );

    res.json({ vehicle_number, model, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;