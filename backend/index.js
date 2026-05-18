const express = require('express');
const cors = require('cors');
const customerRoutes = require('./routes/customers');
const productRoutes = require('./routes/products');
require('dotenv').config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const salesRoutes = require('./routes/sales');
app.use('/api/sales', salesRoutes);

app.use('/api/customers', customerRoutes);

app.use('/api/products', productRoutes);

// Basic test route
app.get('/', (req, res) => {
  res.send('Sales Intelligence API is running...');
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});