const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const messageController = require('../controllers/messageController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Конфигурация multer для загрузки изображений
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads/chat-images/'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'chat-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Разрешаем только изображения
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Можно загружать только изображения'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
});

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

// Маршрут для отправки сообщения с изображением
router.post('/send-with-image', 
  authenticateToken,
  upload.single('image'),
  messageController.sendMessageWithImage
);

// Маршрут для получения логов чата (оставляем для совместимости)
router.get('/:bookingId/logs', authenticateToken, messageController.getChatLogs);

module.exports = router; 