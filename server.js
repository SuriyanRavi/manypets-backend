require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, 'uploads', 'pets');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const petRoutes = require('./routes/pets');
const planRoutes = require('./routes/plans');
const claimRoutes = require('./routes/claims');
const appointmentRoutes = require('./routes/appointments');
const paymentRoutes = require('./routes/payments');
const articleRoutes = require('./routes/articles');
const aiRoutes = require('./routes/ai');
const notificationRoutes = require('./routes/notifications');
const policyRoutes = require('./routes/policies');

app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'ManyPets API is running' });
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT} bound to 0.0.0.0 ensuring mobile access!`);
});
