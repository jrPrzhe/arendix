const express = require('express');
const router = express.Router();

// Импортируем подроутеры
const listRouter = require('./seller/list');
const statsRouter = require('./seller/stats');
const productsRouter = require('./seller/products');
const profileRouter = require('./seller/profile');

// Подключаем подроутеры
router.use('/list', listRouter);
router.use('/stats', statsRouter);
router.use('/products', productsRouter);
router.use('/', profileRouter);

// Маршрут для обновления статуса бронирования продавцом
router.patch('/bookings/:id/status', 
  require('../middleware/auth').authenticateToken, 
  async (req, res) => {
    try {
      const { updateBookingStatus } = require('../controllers/bookingController');
      await updateBookingStatus(req, res);
    } catch (error) {
      console.error('Ошибка обновления статуса бронирования продавцом:', error);
      res.status(500).json({ success: false, error: 'Ошибка обновления статуса бронирования' });
    }
  }
);

module.exports = router;
