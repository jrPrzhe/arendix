const express = require('express');
const router = express.Router();
const notificationIntegrationController = require('../controllers/notificationIntegrationController');

// Роуты для интеграции уведомлений (без аутентификации, так как вызываются из триггеров)

// Отправить уведомление о создании бронирования
router.post('/booking-created', notificationIntegrationController.sendBookingCreatedNotification);

// Отправить уведомление о подтверждении бронирования
router.post('/booking-confirmed', notificationIntegrationController.sendBookingConfirmedNotification);

// Отправить уведомление о завершении аренды
router.post('/rental-completed', notificationIntegrationController.sendRentalCompletedNotification);

// Получить статус интеграции (для мониторинга)
router.get('/status', notificationIntegrationController.getIntegrationStatus);

module.exports = router;
