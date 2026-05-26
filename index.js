require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Routes
const userRoutes = require('./src/routes/users');
const jobRoutes = require('./src/routes/jobs');
const alertRoutes = require('./src/routes/alerts');

app.use('/users', userRoutes);
app.use('/jobs', jobRoutes);
app.use('/alerts', alertRoutes);

// Global error handler — catches any unhandled errors in route handlers
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});