require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Connect to Database
// Note: We'll wait to connect until we have a real URI, or we'll let it fail gracefully
if(process.env.MONGO_URI) {
  connectDB();
} else {
  console.log('No MONGO_URI found, skipping database connection for now.');
}

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/stocks', require('./routes/stockRoutes'));
app.use('/api/watchlist', require('./routes/watchlistRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));

// Basic route
app.get('/', (req, res) => {
  res.send('Stock Market Dashboard API is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
