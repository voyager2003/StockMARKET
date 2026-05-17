const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  symbol: {
    type: String,
    required: true,
    uppercase: true
  }
}, {
  timestamps: true
});

// Ensure a user can only have one instance of a symbol in their watchlist
watchlistSchema.index({ user: 1, symbol: 1 }, { unique: true });

const Watchlist = mongoose.model('Watchlist', watchlistSchema);
module.exports = Watchlist;
