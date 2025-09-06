const TelegramCampaignService = require('../services/telegramCampaignService');
const telegramCampaignService = new TelegramCampaignService();

// ========================================
// TELEGRAM КАМПАНИИ
// ========================================

// Получение всех Telegram кампаний
const getAllTelegramCampaigns = async (req, res) => {
    try {
        const campaigns = await telegramCampaignService.getAllCampaigns();
        res.json({ 
            success: true,
            campaigns 
        });
    } catch (error) {
        console.error('Ошибка получения Telegram кампаний:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка получения Telegram кампаний' 
        });
    }
};

// Получение Telegram кампании по ID
const getTelegramCampaignById = async (req, res) => {
    try {
        const { campaignId } = req.params;
        const campaign = await telegramCampaignService.getCampaignById(campaignId);
        
        if (!campaign) {
            return res.status(404).json({ 
                success: false,
                error: 'Telegram кампания не найдена' 
            });
        }
        
        res.json({ 
            success: true,
            campaign 
        });
    } catch (error) {
        console.error('Ошибка получения Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка получения Telegram кампании' 
        });
    }
};

// Создание новой Telegram кампании
const createTelegramCampaign = async (req, res) => {
    try {
        const {
            name,
            description,
            message_text,
            target_type,
            target_categories = [],
            target_sellers = [],
            scheduled_at
        } = req.body;

        const createdBy = req.user.id;
        
        if (!name || !message_text || !target_type) {
            return res.status(400).json({ 
                success: false,
                error: 'Название, текст сообщения и тип целевой аудитории обязательны' 
            });
        }

        // Валидация target_type
        if (!['all_sellers', 'by_category', 'specific_sellers'].includes(target_type)) {
            return res.status(400).json({
                success: false,
                error: 'Неверный тип целевой аудитории'
            });
        }

        // Валидация для by_category
        if (target_type === 'by_category' && (!target_categories || target_categories.length === 0)) {
            return res.status(400).json({
                success: false,
                error: 'Для рассылки по категориям необходимо указать категории'
            });
        }

        // Валидация для specific_sellers
        if (target_type === 'specific_sellers' && (!target_sellers || target_sellers.length === 0)) {
            return res.status(400).json({
                success: false,
                error: 'Для точечной рассылки необходимо указать продавцов'
            });
        }
        
        const campaign = await telegramCampaignService.createCampaign(
            { name, description, message_text, target_type, target_categories, target_sellers, scheduled_at },
            createdBy
        );
        
        res.status(201).json({ 
            success: true,
            message: 'Telegram кампания создана успешно',
            campaign 
        });
    } catch (error) {
        console.error('Ошибка создания Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка создания Telegram кампании' 
        });
    }
};

// Обновление Telegram кампании
const updateTelegramCampaign = async (req, res) => {
    try {
        const { campaignId } = req.params;
        const updateData = req.body;
        
        const campaign = await telegramCampaignService.updateTelegramCampaign(campaignId, updateData);
        
        if (!campaign) {
            return res.status(404).json({ 
                success: false,
                error: 'Telegram кампания не найдена' 
            });
        }
        
        res.json({ 
            success: true,
            message: 'Telegram кампания обновлена успешно',
            campaign 
        });
    } catch (error) {
        console.error('Ошибка обновления Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка обновления Telegram кампании' 
        });
    }
};

// Удаление Telegram кампании
const deleteTelegramCampaign = async (req, res) => {
    try {
        const { campaignId } = req.params;
        const campaign = await telegramCampaignService.deleteTelegramCampaign(campaignId);
        
        if (!campaign) {
            return res.status(404).json({ 
                success: false,
                error: 'Telegram кампания не найдена' 
            });
        }
        
        res.json({ 
            success: true,
            message: 'Telegram кампания удалена успешно',
            campaign 
        });
    } catch (error) {
        console.error('Ошибка удаления Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка удаления Telegram кампании' 
        });
    }
};

// Выполнение Telegram кампании
const executeTelegramCampaign = async (req, res) => {
    try {
        const { campaignId } = req.params;
        
        const result = await telegramCampaignService.executeCampaign(campaignId);
        
        res.json({ 
            success: true,
            message: 'Telegram кампания выполнена',
            result 
        });
    } catch (error) {
        console.error('Ошибка выполнения Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: error.message || 'Ошибка выполнения Telegram кампании' 
        });
    }
};

// Отмена Telegram кампании
const cancelTelegramCampaign = async (req, res) => {
    try {
        const { campaignId } = req.params;
        
        const campaign = await telegramCampaignService.updateTelegramCampaign(campaignId, { 
            status: 'cancelled' 
        });
        
        if (!campaign) {
            return res.status(404).json({ 
                success: false,
                error: 'Telegram кампания не найдена' 
            });
        }
        
        res.json({ 
            success: true,
            message: 'Telegram кампания отменена',
            campaign 
        });
    } catch (error) {
        console.error('Ошибка отмены Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка отмены Telegram кампании' 
        });
    }
};

// ========================================
// СТАТИСТИКА И ЛОГИ
// ========================================

// Получение статистики кампании
const getTelegramCampaignStats = async (req, res) => {
    try {
        const { campaignId } = req.params;
        const stats = await telegramCampaignService.getCampaignStats(campaignId);
        
        res.json({ 
            success: true,
            stats 
        });
    } catch (error) {
        console.error('Ошибка получения статистики Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка получения статистики Telegram кампании' 
        });
    }
};

// Получение логов кампании
const getTelegramCampaignLogs = async (req, res) => {
    try {
        const { campaignId } = req.params;
        const logs = await telegramCampaignService.getCampaignLogs(campaignId);
        
        res.json({ 
            success: true,
            logs 
        });
    } catch (error) {
        console.error('Ошибка получения логов Telegram кампании:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка получения логов Telegram кампании' 
        });
    }
};

// ========================================
// ШАБЛОНЫ СООБЩЕНИЙ
// ========================================

// Получение всех шаблонов сообщений
const getAllMessageTemplates = async (req, res) => {
    try {
        const templates = await telegramCampaignService.getAllMessageTemplates();
        res.json({ 
            success: true,
            templates 
        });
    } catch (error) {
        console.error('Ошибка получения шаблонов сообщений:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка получения шаблонов сообщений' 
        });
    }
};

// Получение шаблона по ID
const getMessageTemplateById = async (req, res) => {
    try {
        const { templateId } = req.params;
        const template = await telegramCampaignService.getMessageTemplateById(templateId);
        
        if (!template) {
            return res.status(404).json({ 
                success: false,
                error: 'Шаблон сообщения не найден' 
            });
        }
        
        res.json({ 
            success: true,
            template 
        });
    } catch (error) {
        console.error('Ошибка получения шаблона сообщения:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка получения шаблона сообщения' 
        });
    }
};

// Создание нового шаблона сообщения
const createMessageTemplate = async (req, res) => {
    try {
        const { name, description, template_text, variables = {} } = req.body;
        const createdBy = req.user.id;
        
        if (!name || !template_text) {
            return res.status(400).json({ 
                success: false,
                error: 'Название и текст шаблона обязательны' 
            });
        }
        
        const template = await telegramCampaignService.createMessageTemplate(
            { name, description, template_text, variables },
            createdBy
        );
        
        res.status(201).json({ 
            success: true,
            message: 'Шаблон сообщения создан успешно',
            template 
        });
    } catch (error) {
        console.error('Ошибка создания шаблона сообщения:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка создания шаблона сообщения' 
        });
    }
};

// Обновление шаблона сообщения
const updateMessageTemplate = async (req, res) => {
    try {
        const { templateId } = req.params;
        const updateData = req.body;
        
        const template = await telegramCampaignService.updateMessageTemplate(templateId, updateData);
        
        if (!template) {
            return res.status(404).json({ 
                success: false,
                error: 'Шаблон сообщения не найден' 
            });
        }
        
        res.json({ 
            success: true,
            message: 'Шаблон сообщения обновлен успешно',
            template 
        });
    } catch (error) {
        console.error('Ошибка обновления шаблона сообщения:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка обновления шаблона сообщения' 
        });
    }
};

// Удаление шаблона сообщения
const deleteMessageTemplate = async (req, res) => {
    try {
        const { templateId } = req.params;
        const template = await telegramCampaignService.deleteMessageTemplate(templateId);
        
        if (!template) {
            return res.status(404).json({ 
                success: false,
                error: 'Шаблон сообщения не найден' 
            });
        }
        
        res.json({ 
            success: true,
            message: 'Шаблон сообщения удален успешно',
            template 
        });
    } catch (error) {
        console.error('Ошибка удаления шаблона сообщения:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка удаления шаблона сообщения' 
        });
    }
};

// ========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ========================================

// Получение доступных переменных для шаблонов
const getTemplateVariables = async (req, res) => {
    try {
        const variables = telegramCampaignService.getTemplateVariables();
        res.json({ 
            success: true,
            variables 
        });
    } catch (error) {
        console.error('Ошибка получения переменных шаблона:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка получения переменных шаблона' 
        });
    }
};

// Получение списка получателей для кампании
const getCampaignRecipients = async (req, res) => {
    try {
        const { campaignId } = req.params;
        const recipients = await telegramCampaignService.getCampaignRecipients(campaignId);
        
        res.json({ 
            success: true,
            recipients,
            count: recipients.length
        });
    } catch (error) {
        console.error('Ошибка получения получателей кампании:', error);
        res.status(500).json({ 
            success: false,
            error: error.message || 'Ошибка получения получателей кампании' 
        });
    }
};

// Получение списка всех продавцов с Telegram аккаунтами
const getTelegramSellers = async (req, res) => {
    try {
        const sellers = await telegramCampaignService.getTelegramSellers();
        
        res.json({ 
            success: true,
            sellers,
            count: sellers.length
        });
    } catch (error) {
        console.error('Ошибка получения списка продавцов:', error);
        res.status(500).json({ 
            success: false,
            error: error.message || 'Ошибка получения списка продавцов' 
        });
    }
};

module.exports = {
    // Кампании
    getAllTelegramCampaigns,
    getTelegramCampaignById,
    createTelegramCampaign,
    updateTelegramCampaign,
    deleteTelegramCampaign,
    executeTelegramCampaign,
    cancelTelegramCampaign,
    
    // Статистика и логи
    getTelegramCampaignStats,
    getTelegramCampaignLogs,
    
    // Шаблоны
    getAllMessageTemplates,
    getMessageTemplateById,
    createMessageTemplate,
    updateMessageTemplate,
    deleteMessageTemplate,
    
    // Вспомогательные функции
    getTemplateVariables,
    getCampaignRecipients,
    getTelegramSellers
};
