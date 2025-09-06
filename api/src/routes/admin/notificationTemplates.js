const express = require('express');
const router = express.Router();
const notificationTemplateController = require('../../controllers/notificationTemplateController');
const { authenticateToken } = require('../../middleware/auth');
const { isAdmin } = require('../../middleware/adminAuth');

// Применяем middleware для проверки JWT токена и прав администратора
router.use(authenticateToken);
router.use(isAdmin);

// Получить все шаблоны уведомлений
router.get('/', notificationTemplateController.getAllTemplates);

// Получить шаблон по ID
router.get('/:id', notificationTemplateController.getTemplateById);

// Создать новый шаблон
router.post('/', notificationTemplateController.createTemplate);

// Обновить шаблон
router.put('/:id', notificationTemplateController.updateTemplate);

// Удалить шаблон
router.delete('/:id', notificationTemplateController.deleteTemplate);

// Переупорядочить шаблоны
router.post('/reorder', notificationTemplateController.reorderTemplates);

// Получить статистику использования шаблонов
router.get('/stats/usage', notificationTemplateController.getTemplateStats);

// Тестирование шаблона
router.post('/:id/test', notificationTemplateController.testTemplate);

module.exports = router;
