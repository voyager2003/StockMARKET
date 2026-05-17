const axios = require('axios');

const FINNHUB_API_KEY = process.env.STOCK_API_KEY || 'your_finnhub_api_key';

// @desc    Get stock quote
// @route   GET /api/stocks/quote/:symbol
// @access  Private
const getStockQuote = async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    
    // Finnhub Quote API
    const response = await axios.get(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`);
    
    if (response.data && response.data.d !== null) {
      // Finnhub returns: c (current), h (high), l (low), o (open), pc (prev close), d (change), dp (change %)
      res.json({
        symbol,
        current: response.data.c,
        high: response.data.h,
        low: response.data.l,
        open: response.data.o,
        previousClose: response.data.pc,
        change: response.data.d,
        percentChange: response.data.dp
      });
    } else {
      res.status(404).json({ message: 'Stock not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching stock data' });
  }
};

// @desc    Get historical data (last 30 days roughly)
// @route   GET /api/stocks/history/:symbol
// @access  Private
const getStockHistory = async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    
    // Finnhub candles API
    const to = Math.floor(Date.now() / 1000); // current time in seconds
    const from = to - (30 * 24 * 60 * 60); // 30 days ago
    
    // Resolution: D for daily
    const response = await axios.get(`https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=D&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`);
    
    if (response.data && response.data.s === 'ok') {
      const formattedData = response.data.t.map((timestamp, index) => ({
        date: new Date(timestamp * 1000).toISOString().split('T')[0],
        price: response.data.c[index]
      }));
      res.json(formattedData);
    } else {
      res.status(404).json({ message: 'No historical data found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching historical data' });
  }
};

module.exports = {
  getStockQuote,
  getStockHistory
};
