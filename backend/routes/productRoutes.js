const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} = require('../controllers/productController.js');
const { protect, seller, admin } = require('../middlewares/authMiddleware.js');

// Public routes
router.route('/').get(getProducts);
router.route('/:id').get(getProductById);

// Seller/Admin protected routes
router.route('/').post(protect, seller, createProduct);
router.route('/:id').put(protect, seller, updateProduct).delete(protect, deleteProduct);

// Buyer protected routes
router.route('/:id/reviews').post(protect, createProductReview);

module.exports = router;
