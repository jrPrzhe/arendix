const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  createReview,
  getUserReviews,
  getRequiredReviews,
  getUserReviewStats,
  getUserPublicReviews,
  getProductReviews,
  createReviewForProduct,
  getUserProductBookings
} = require('../controllers/reviewController');

// Создание отзыва (требует авторизации)
router.post('/:bookingId', authenticateToken, createReview);

// Получение отзывов пользователя (требует авторизации)
router.get('/my', authenticateToken, getUserReviews);

// Получение необходимых отзывов (требует авторизации)
router.get('/required', authenticateToken, getRequiredReviews);

// Получение статистики отзывов пользователя (требует авторизации)
router.get('/my/stats', authenticateToken, getUserReviewStats);

// Получение публичных отзывов о пользователе (не требует авторизации)
router.get('/user/:userId', getUserPublicReviews);

// Новые endpoints для отзывов о товарах
router.get('/product/:productId', getProductReviews);
router.post('/product/:productId/booking/:bookingId', authenticateToken, createReviewForProduct);
router.get('/product/:productId/bookings', authenticateToken, getUserProductBookings);

module.exports = router;
