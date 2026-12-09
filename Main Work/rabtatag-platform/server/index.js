const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth');
app.use('/api', authRoutes);

app.get('/', (req, res) => {
  res.send('RabtaTag API is running ✅');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


const vehicleRoutes = require('./routes/vehicles');
const qrRoutes = require('./routes/qr');

app.use('/api/vehicles', vehicleRoutes);
app.use('/api/qr', qrRoutes);
const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);