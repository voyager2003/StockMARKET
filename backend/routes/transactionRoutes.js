const express = require('express');
const router = express.Router();
const { submitTransaction, getMyTransactions, getAllTransactions, updateTransactionStatus } = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.route('/')
  .post(protect, submitTransaction)
  .get(protect, getMyTransactions);

router.route('/all')
  .get(protect, admin, getAllTransactions);

router.route('/:id/status')
  .put(protect, admin, updateTransactionStatus);

module.exports = router;
