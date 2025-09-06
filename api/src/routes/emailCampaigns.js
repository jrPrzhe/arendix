const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { isAdmin } = require('../middleware/adminAuth');
const {
  getEmailTemplates,
  getEmailTemplateById,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
  getEmailCampaigns,
  getEmailCampaignById,
  createEmailCampaign,
  updateEmailCampaign,
  executeEmailCampaign,
  cancelEmailCampaign,
  getCampaignStats,
  getCampaignLogs,
  getUsersByGroups,
  sendTestEmail,
  getTemplateVariables
} = require('../controllers/emailCampaignController');

// Middleware для проверки прав администратора
router.use(authenticateToken, isAdmin);

// ========================================
// EMAIL ШАБЛОНЫ
// ========================================

// GET /api/admin/email-campaigns/templates - получить все email-шаблоны
router.get('/templates', getEmailTemplates);

// GET /api/admin/email-campaigns/templates/:templateId - получить email-шаблон по ID
router.get('/templates/:templateId', getEmailTemplateById);

// POST /api/admin/email-campaigns/templates - создать новый email-шаблон
router.post('/templates', createEmailTemplate);

// PUT /api/admin/email-campaigns/templates/:templateId - обновить email-шаблон
router.put('/templates/:templateId', updateEmailTemplate);

// DELETE /api/admin/email-campaigns/templates/:templateId - удалить email-шаблон
router.delete('/templates/:templateId', deleteEmailTemplate);

// ========================================
// EMAIL КАМПАНИИ
// ========================================

// GET /api/admin/email-campaigns - получить все кампании рассылки
router.get('/', getEmailCampaigns);

// GET /api/admin/email-campaigns/:campaignId - получить кампанию по ID
router.get('/:campaignId', getEmailCampaignById);

// POST /api/admin/email-campaigns - создать новую кампанию рассылки
router.post('/', createEmailCampaign);

// PUT /api/admin/email-campaigns/:campaignId - обновить кампанию рассылки
router.put('/:campaignId', updateEmailCampaign);

// POST /api/admin/email-campaigns/:campaignId/execute - выполнить кампанию рассылки
router.post('/:campaignId/execute', executeEmailCampaign);

// POST /api/admin/email-campaigns/:campaignId/cancel - отменить кампанию рассылки
router.post('/:campaignId/cancel', cancelEmailCampaign);

// ========================================
// СТАТИСТИКА И ЛОГИ
// ========================================

// GET /api/admin/email-campaigns/:campaignId/stats - получить статистику кампании
router.get('/:campaignId/stats', getCampaignStats);

// GET /api/admin/email-campaigns/:campaignId/logs - получить логи кампании
router.get('/:campaignId/logs', getCampaignLogs);

// ========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ========================================

// GET /api/admin/email-campaigns/users/by-groups - получить пользователей по группам
router.get('/users/by-groups', getUsersByGroups);

// GET /api/admin/email-campaigns/template-variables - получить доступные переменные шаблона
router.get('/template-variables', getTemplateVariables);

// POST /api/admin/email-campaigns/send-test - отправить тестовый email
router.post('/send-test', sendTestEmail);

module.exports = router;
