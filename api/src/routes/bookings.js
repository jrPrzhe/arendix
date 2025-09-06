const express = require('express');
const { body, validationResult } = require('express-validator');
const bookingController = require('../controllers/bookingController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Middleware для обработки ошибок валидации
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Ошибка валидации',
      details: errors.array()
    });
  }
  next();
};

// Валидация для создания черновика
const createDraftValidation = [
  body('productId').isUUID().withMessage('Неверный ID товара'),
  body('startDate').isISO8601().withMessage('Неверная дата начала'),
  body('endDate').isISO8601().withMessage('Неверная дата окончания'),
  body('quantity').optional().isInt({ min: 1, max: 10 }).withMessage('Количество должно быть от 1 до 10'),
  body('notes').optional().isString().isLength({ max: 500 }).withMessage('Примечания не должны превышать 500 символов')
];

// Валидация для отклонения/отмены
const reasonValidation = [
  body('reason').isString().isLength({ min: 1, max: 500 }).withMessage('Причина должна быть указана (до 500 символов)')
];

// Маршруты для бронирований
router.post('/draft', 
  authenticateToken, 
  createDraftValidation, 
  handleValidationErrors, 
  bookingController.createDraft
);

// Проверка доступности товара
router.get('/availability/:productId', 
  bookingController.checkProductAvailability
);

// Новые маршруты для подписания договоров
router.post('/:bookingId/sign-and-submit', 
  authenticateToken,
  [
    body('contractData').isObject().withMessage('Данные договора должны быть объектом')
  ],
  handleValidationErrors,
  bookingController.signContractAndSubmit
);

router.post('/:bookingId/sign-and-confirm', 
  authenticateToken,
  [
    body('contractData').isObject().withMessage('Данные договора должны быть объектом')
  ],
  handleValidationErrors,
  bookingController.signContractAndConfirm
);

// Передача товара в аренду
router.post('/:bookingId/transfer', 
  authenticateToken,
  bookingController.transferItem
);

// Обратная совместимость со старыми маршрутами
router.post('/:bookingId/submit', 
  authenticateToken, 
  bookingController.submitBooking
);

router.post('/:bookingId/confirm', 
  authenticateToken, 
  bookingController.confirmBooking
);

router.post('/:bookingId/reject', 
  authenticateToken, 
  reasonValidation, 
  handleValidationErrors, 
  bookingController.rejectBooking
);

router.post('/:bookingId/cancel', 
  authenticateToken, 
  reasonValidation, 
  handleValidationErrors, 
  bookingController.cancelBooking
);

// Ручное завершение аренды (продавец) — active -> completed
router.post('/:bookingId/complete', 
  authenticateToken, 
  bookingController.completeBooking
);

router.get('/', 
  authenticateToken, 
  bookingController.getUserBookings
);

router.get('/:bookingId', 
  authenticateToken, 
  bookingController.getBookingDetails
);

// Маршруты для работы с договорами
const contractTemplateController = require('../controllers/contractTemplateController');

router.get('/:bookingId/contract/template', 
  authenticateToken, 
  contractTemplateController.getTemplateForBooking
);

router.post('/:bookingId/contract', 
  authenticateToken, 
  bookingController.saveContract
);

router.get('/:bookingId/contract', 
  authenticateToken, 
  bookingController.getContract
);

router.get('/:bookingId/contract/pdf', 
  authenticateToken, 
  bookingController.downloadContractPDF
);

// Обновление статуса бронирования
router.patch('/:bookingId/status', 
  authenticateToken, 
  async (req, res) => {
    try {
      const { updateBookingStatus } = require('../controllers/bookingController');
      await updateBookingStatus(req, res);
    } catch (error) {
      console.error('Ошибка обновления статуса бронирования:', error);
      res.status(500).json({ success: false, error: 'Ошибка обновления статуса бронирования' });
    }
  }
);

// Маршруты для администратора
router.get('/admin/all', 
  authenticateToken, 
  bookingController.getAllBookings
);

router.delete('/admin/:bookingId', 
  authenticateToken, 
  bookingController.deleteBooking
);

module.exports = router; 