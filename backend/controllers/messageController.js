const Message = require('../models/Message.js');

// @desc    Get all conversations for a user
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all messages where the user is sender or receiver
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .populate('product', 'title images')
      .sort({ createdAt: -1 });

    // Group by conversationId to get unique conversations with latest message
    const conversationsMap = new Map();
    
    messages.forEach(msg => {
      if (!conversationsMap.has(msg.conversationId)) {
        conversationsMap.set(msg.conversationId, msg);
      }
    });

    const conversations = Array.from(conversationsMap.values());
    
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get messages for a specific conversation
// @route   GET /api/messages/:conversationId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      conversationId: req.params.conversationId,
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a new message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, productId, text } = req.body;
    const senderId = req.user._id;

    // Create a unique conversation ID based on the two users and the product
    const participants = [senderId.toString(), receiverId.toString()].sort();
    const conversationId = `${participants[0]}_${participants[1]}_${productId}`;

    const message = new Message({
      conversationId,
      sender: senderId,
      receiver: receiverId,
      product: productId,
      text,
    });

    const savedMessage = await message.save();
    
    await savedMessage.populate('sender', 'name avatar');
    await savedMessage.populate('receiver', 'name avatar');

    res.status(201).json(savedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
};
