const express = require('express');
const { body, validationResult } = require('express-validator');
const messageController = require('../controllers/messageController');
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

// Валидация для отправки сообщения
const sendMessageValidation = [
  body('message_text')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Текст сообщения должен содержать от 1 до 1000 символов'),
  body('message_type')
    .optional()
    .isIn(['text', 'image', 'file'])
    .withMessage('Тип сообщения должен быть text, image или file')
];

// Маршруты для чата
router.get('/chats', authenticateToken, messageController.getChats);
router.get('/unread-count', authenticateToken, messageController.getUnreadCount);
router.get('/:chatId/messages', authenticateToken, messageController.getMessages);
router.post('/:chatId/messages',
  authenticateToken,
  sendMessageValidation,
  handleValidationErrors,
  messageController.sendMessage
);
router.patch('/:chatId/mark-read', authenticateToken, messageController.markAsRead);

// Новый маршрут для инициации чата по товару
router.post('/initiate/:productId', authenticateToken, messageController.initiateChat);

// Маршрут для получения логов чата (оставляем для совместимости)
router.get('/:bookingId/logs', authenticateToken, messageController.getChatLogs);

module.exports = router; 