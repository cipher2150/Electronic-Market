const express = require('express');
const router = express.Router();
const {
  getConversations,
  getMessages,
  sendMessage,
} = require('../controllers/messageController.js');
const { protect } = require('../middlewares/authMiddleware.js');

router.route('/conversations').get(protect, getConversations);
router.route('/:conversationId').get(protect, getMessages);
router.route('/').post(protect, sendMessage);

module.exports = router;
