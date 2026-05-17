const Transaction = require('../models/Transaction');
const User = require('../models/User');

// @desc    Submit a buy/sell request
// @route   POST /api/transactions
// @access  Private
const submitTransaction = async (req, res) => {
  try {
    const { symbol, type, shares, price } = req.body;

    if (!symbol || !type || !shares || !price) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }

    const totalAmount = shares * price;

    // Check balance for buy requests (optional enhancement: reserve funds on pending, but let's just do a basic check)
    if (type === 'buy' && req.user.balance < totalAmount) {
      return res.status(400).json({ message: 'Insufficient funds' });
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      symbol,
      type,
      shares,
      price,
      totalAmount,
      status: 'pending'
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user's transactions
// @route   GET /api/transactions
// @access  Private
const getMyTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all transactions (Admin)
// @route   GET /api/transactions/all
// @access  Private/Admin
const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update transaction status (Admin)
// @route   PUT /api/transactions/:id/status
// @access  Private/Admin
const updateTransactionStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: 'Transaction already processed' });
    }

    transaction.status = status;

    // If approved, update user balance and portfolio logic
    if (status === 'approved') {
      const user = await User.findById(transaction.user);
      if (transaction.type === 'buy') {
        user.balance -= transaction.totalAmount;
      } else if (transaction.type === 'sell') {
        user.balance += transaction.totalAmount;
      }
      await user.save();
    }

    await transaction.save();

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitTransaction,
  getMyTransactions,
  getAllTransactions,
  updateTransactionStatus
};
