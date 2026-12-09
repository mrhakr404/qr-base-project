const express = require('express');
const router = express.Router();
const pool = require('../db_pool');
const verifyToken = require('../middleware/auth');

// Add Vehicle
router.post('/', verifyToken, async (req, res) => {
  try {
    const { vehicle_number, vehicle_type, model } = req.body;
    const result = await pool.query(
      `INSERT INTO vehicles (user_id, vehicle_number, vehicle_type, model)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.user.id, vehicle_number, vehicle_type, model]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get My Vehicles (with QR status + scan count)
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.*, q.qr_token, q.status AS qr_status, q.scan_count
       FROM vehicles v
       LEFT JOIN qr_tags q ON q.vehicle_id = v.id
       WHERE v.user_id = $1
       ORDER BY v.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Recent scans across ALL of this user's vehicles (for the Overview feed)
router.get('/recent-scans', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.scanned_at, v.vehicle_number, v.model
       FROM scan_logs s
       JOIN vehicles v ON v.id = s.vehicle_id
       WHERE v.user_id = $1
       ORDER BY s.scanned_at DESC
       LIMIT 5`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Vehicle
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { vehicle_number, vehicle_type, model } = req.body;
    const result = await pool.query(
      `UPDATE vehicles SET vehicle_number=$1, vehicle_type=$2, model=$3
       WHERE id=$4 AND user_id=$5 RETURNING *`,
      [vehicle_number, vehicle_type, model, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Vehicle not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Vehicle
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM vehicles WHERE id=$1 AND user_id=$2 RETURNING *',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ message: 'Vehicle deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Recent scan activity for one vehicle (owner only)
router.get('/:id/scans', verifyToken, async (req, res) => {
  try {
    const owns = await pool.query(
      'SELECT id FROM vehicles WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (owns.rows.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const result = await pool.query(
      'SELECT scanned_at FROM scan_logs WHERE vehicle_id = $1 ORDER BY scanned_at DESC LIMIT 10',
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

