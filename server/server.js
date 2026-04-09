const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Log paths for debugging
const frontendPath = path.join(__dirname, '..');
console.log('📁 __dirname:', __dirname);
console.log('📁 Frontend path:', frontendPath);
console.log('📁 Files:', require('fs').readdirSync(frontendPath));

// Serve frontend files
app.use(express.static(frontendPath));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);

// Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});