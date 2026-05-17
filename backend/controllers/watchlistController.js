const Watchlist = require('../models/Watchlist');

// @desc    Add a stock to watchlist
// @route   POST /api/watchlist
// @access  Private
const addToWatchlist = async (req, res) => {
  try {
    const { symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({ message: 'Please provide a symbol' });
    }

    const exists = await Watchlist.findOne({ user: req.user._id, symbol: symbol.toUpperCase() });
    if (exists) {
      return res.status(400).json({ message: 'Stock already in watchlist' });
    }

    const item = await Watchlist.create({
      user: req.user._id,
      symbol: symbol.toUpperCase()
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's watchlist
// @route   GET /api/watchlist
// @access  Private
const getWatchlist = async (req, res) => {
  try {
    const watchlist = await Watchlist.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove a stock from watchlist
// @route   DELETE /api/watchlist/:symbol
// @access  Private
const removeFromWatchlist = async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    
    const item = await Watchlist.findOneAndDelete({ user: req.user._id, symbol });
    
    if (!item) {
      return res.status(404).json({ message: 'Stock not found in watchlist' });
    }

    res.json({ message: 'Removed from watchlist', symbol });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist
};
