const express = require('express');
const { body, validationResult } = require('express-validator');
const agreementController = require('../controllers/agreementController');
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

// Валидация для отзыва соглашения
const revokeValidation = [
  body('reason').optional().isString().isLength({ max: 500 }).withMessage('Причина отзыва не должна превышать 500 символов')
];

// Маршруты для соглашений

// Принятие соглашения клиентом
router.post('/:bookingId/client/accept', 
  authenticateToken, 
  agreementController.acceptClientAgreement
);

// Принятие соглашения продавцом
router.post('/:bookingId/seller/accept', 
  authenticateToken, 
  agreementController.acceptSellerAgreement
);

// Получение статуса соглашений
router.get('/:bookingId/status', 
  authenticateToken, 
  agreementController.getAgreementStatus
);

// Генерация PDF договора
router.get('/:bookingId/pdf', 
  authenticateToken, 
  agreementController.generateAgreementPDF
);

// Отзыв соглашения
router.post('/:bookingId/revoke', 
  authenticateToken, 
  revokeValidation, 
  handleValidationErrors, 
  agreementController.revokeAgreement
);

module.exports = router;
