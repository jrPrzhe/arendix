const express = require('express');
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Валидация для регистрации
const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Введите корректный email адрес'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов'),
  body('first_name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Имя должно содержать от 2 до 50 символов'),
  body('last_name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Фамилия должна содержать от 2 до 50 символов'),
  body('phone')
    .optional()
    .matches(/^[\+]?[0-9\s\-\(\)]{10,}$/)
    .withMessage('Введите корректный номер телефона'),
  body('role')
    .optional()
    .isIn(['client', 'seller'])
    .withMessage('Роль должна быть client или seller')
];

// Валидация для входа
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Введите корректный email адрес'),
  body('password')
    .notEmpty()
    .withMessage('Введите пароль')
];

// Валидация для сброса пароля
const resetPasswordValidation = [
  body('token')
    .notEmpty()
    .withMessage('Токен обязателен'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Новый пароль должен содержать минимум 6 символов')
];

// Middleware для обработки ошибок валидации
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Ошибка валидации',
      details: errors.array()
    });
  }
  next();
};

// Маршруты аутентификации (временно без валидации)
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/resend-verification', authController.resendVerification);
router.post('/forgot-password', 
  [body('email').isEmail().normalizeEmail()], 
  handleValidationErrors, 
  authController.forgotPassword
);
router.post('/reset-password', resetPasswordValidation, handleValidationErrors, authController.resetPassword);
router.get('/me', authenticateToken, authController.getMe);
router.post('/logout', authenticateToken, authController.logout);

module.exports = router; 