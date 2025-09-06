const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { isAdmin } = require('../middleware/adminAuth');
const {
    getAllTelegramCampaigns,
    getTelegramCampaignById,
    createTelegramCampaign,
    updateTelegramCampaign,
    deleteTelegramCampaign,
    executeTelegramCampaign,
    cancelTelegramCampaign,
    getTelegramCampaignStats,
    getTelegramCampaignLogs,
    getAllMessageTemplates,
    getMessageTemplateById,
    createMessageTemplate,
    updateMessageTemplate,
    deleteMessageTemplate,
    getTemplateVariables,
    getCampaignRecipients,
    getTelegramSellers
} = require('../controllers/telegramCampaignController');

// Middleware для проверки прав администратора
router.use(authenticateToken, isAdmin);

// ========================================
// ШАБЛОНЫ СООБЩЕНИЙ (должны быть ПЕРЕД динамическими маршрутами)
// ========================================

// GET /api/admin/telegram-campaigns/templates - получить все шаблоны сообщений
router.get('/templates', getAllMessageTemplates);

// GET /api/admin/telegram-campaigns/templates/:templateId - получить шаблон по ID
router.get('/templates/:templateId', getMessageTemplateById);

// POST /api/admin/telegram-campaigns/templates - создать новый шаблон
router.post('/templates', createMessageTemplate);

// PUT /api/admin/telegram-campaigns/templates/:templateId - обновить шаблон
router.put('/templates/:templateId', updateMessageTemplate);

// DELETE /api/admin/telegram-campaigns/templates/:templateId - удалить шаблон
router.delete('/templates/:templateId', deleteMessageTemplate);

// ========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ========================================

// GET /api/admin/telegram-campaigns/template-variables - получить доступные переменные шаблона
router.get('/template-variables', getTemplateVariables);

// GET /api/admin/telegram-campaigns/sellers - получить список продавцов с Telegram
router.get('/sellers', getTelegramSellers);

// ========================================
// TELEGRAM КАМПАНИИ
// ========================================

// GET /api/admin/telegram-campaigns - получить все Telegram кампании
router.get('/', getAllTelegramCampaigns);

// GET /api/admin/telegram-campaigns/:campaignId - получить Telegram кампанию по ID
router.get('/:campaignId', getTelegramCampaignById);

// POST /api/admin/telegram-campaigns - создать новую Telegram кампанию
router.post('/', createTelegramCampaign);

// PUT /api/admin/telegram-campaigns/:campaignId - обновить Telegram кампанию
router.put('/:campaignId', updateTelegramCampaign);

// DELETE /api/admin/telegram-campaigns/:campaignId - удалить Telegram кампанию
router.delete('/:campaignId', deleteTelegramCampaign);

// POST /api/admin/telegram-campaigns/:campaignId/execute - выполнить Telegram кампанию
router.post('/:campaignId/execute', executeTelegramCampaign);

// POST /api/admin/telegram-campaigns/:campaignId/cancel - отменить Telegram кампанию
router.post('/:campaignId/cancel', cancelTelegramCampaign);

// ========================================
// СТАТИСТИКА И ЛОГИ
// ========================================

// GET /api/admin/telegram-campaigns/:campaignId/stats - получить статистику кампании
router.get('/:campaignId/stats', getTelegramCampaignStats);

// GET /api/admin/telegram-campaigns/:campaignId/logs - получить логи кампании
router.get('/:campaignId/logs', getTelegramCampaignLogs);

// GET /api/admin/telegram-campaigns/:campaignId/recipients - получить список получателей кампании
router.get('/:campaignId/recipients', getCampaignRecipients);

module.exports = router;
