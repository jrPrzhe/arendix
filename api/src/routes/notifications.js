const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getUserNotifications,
  getBookingNotificationHistory,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  updateEmailNotificationSettings,
  getEmailNotificationSettings,
  sendTestEmailNotification
} = require('../controllers/notificationController');

// GET /api/notifications - получить уведомления пользователя
router.get('/', authenticateToken, getUserNotifications);

// GET /api/notifications/unread-count - получить количество непрочитанных уведомлений
router.get('/unread-count', authenticateToken, getUnreadCount);

// GET /api/notifications/booking/:bookingId/history - получить историю уведомлений по заказу
router.get('/booking/:bookingId/history', authenticateToken, getBookingNotificationHistory);

// PUT /api/notifications/:notificationId/read - пометить уведомление как прочитанное
router.put('/:notificationId/read', authenticateToken, markAsRead);

// PUT /api/notifications/read-all - пометить все уведомления как прочитанные
router.put('/read-all', authenticateToken, markAllAsRead);

// DELETE /api/notifications/:notificationId - удалить уведомление
router.delete('/:notificationId', authenticateToken, deleteNotification);

// Email notification settings
// GET /api/notifications/email-settings - получить настройки email-уведомлений
router.get('/email-settings', authenticateToken, getEmailNotificationSettings);

// PUT /api/notifications/email-settings - обновить настройки email-уведомлений
router.put('/email-settings', authenticateToken, updateEmailNotificationSettings);

// POST /api/notifications/send-test-email - отправить тестовое email-уведомление
router.post('/send-test-email', authenticateToken, sendTestEmailNotification);

module.exports = router;