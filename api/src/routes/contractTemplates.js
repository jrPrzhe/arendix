const express = require('express');
const router = express.Router();
const contractTemplateController = require('../controllers/contractTemplateController');
const { authenticateToken } = require('../middleware/auth');

// Публичный эндпоинт для получения шаблона по типу доставки
// Используется фронтендом для загрузки шаблонов без авторизации
router.get('/by-delivery-type/:type', contractTemplateController.getTemplateByDeliveryType);

// Авторизованный эндпоинт для получения шаблона конкретного бронирования
// Проверяет права доступа к бронированию
router.get('/booking/:bookingId', authenticateToken, contractTemplateController.getTemplateForBooking);

// Административный эндпоинт для получения всех шаблонов
router.get('/', authenticateToken, contractTemplateController.getAllTemplates);

// Административный эндпоинт для получения шаблона по ID
router.get('/:id', authenticateToken, contractTemplateController.getTemplateById);

// Административный эндпоинт для создания шаблона
router.post('/', authenticateToken, contractTemplateController.createTemplate);

// Административный эндпоинт для обновления шаблона
router.put('/:id', authenticateToken, contractTemplateController.updateTemplate);

// Административный эндпоинт для удаления шаблона
router.delete('/:id', authenticateToken, contractTemplateController.deleteTemplate);

// Административный эндпоинт для установки шаблона по умолчанию
router.put('/:id/set-default', authenticateToken, contractTemplateController.setDefaultTemplate);

module.exports = router;