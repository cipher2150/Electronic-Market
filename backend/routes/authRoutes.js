const express = require('express');
const router = express.Router();
const {
  registerUser,
  authUser,
  getUserProfile,
  toggleWishlist,
  getUsers,
  deleteUser,
} = require('../controllers/authController.js');
const { protect, admin } = require('../middlewares/authMiddleware.js');

router.route('/').post(registerUser).get(protect, admin, getUsers);
router.post('/login', authUser);
router.get('/profile', protect, getUserProfile);
router.post('/wishlist', protect, toggleWishlist);
router.route('/:id').delete(protect, admin, deleteUser);

module.exports = router;
