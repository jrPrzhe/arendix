const express = require('express');
const router = express.Router();
const telegramController = require('../controllers/telegramController');
const { authenticateToken } = require('../middleware/auth');

// Генерация кода для привязки Telegram-аккаунта (требует авторизации)
router.post('/binding/generate', authenticateToken, telegramController.generateBindingCode);

// Подтверждение привязки (публичный маршрут - вызывается ботом)
router.post('/binding/confirm', telegramController.confirmBinding);

// Получение статуса Telegram-интеграции (требует авторизации)
router.get('/status', authenticateToken, telegramController.getTelegramStatus);

// Отключение Telegram-аккаунта (требует авторизации)
router.post('/disconnect', authenticateToken, telegramController.disconnectTelegram);

// Переключение статуса уведомлений (требует авторизации)
router.post('/notifications/toggle', authenticateToken, telegramController.toggleNotifications);

// Отправка тестового уведомления (требует авторизации)
router.post('/test/send', authenticateToken, telegramController.sendTestNotification);

// Авторизация через Telegram Web App (публичный маршрут)
router.post('/webapp/auth', telegramController.webAppAuth);

module.exports = router;
