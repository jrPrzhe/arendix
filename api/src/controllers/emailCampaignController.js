const emailCampaignService = require('../services/emailCampaignService');

// Получение всех email-шаблонов
const getEmailTemplates = async (req, res) => {
  try {
    const templates = await emailCampaignService.getEmailTemplates();
    res.json({ templates });
  } catch (error) {
    console.error('Error fetching email templates:', error);
    res.status(500).json({ error: 'Failed to fetch email templates' });
  }
};

// Получение email-шаблона по ID
const getEmailTemplateById = async (req, res) => {
  try {
    const { templateId } = req.params;
    const template = await emailCampaignService.getEmailTemplateById(templateId);
    
    if (!template) {
      return res.status(404).json({ error: 'Email template not found' });
    }
    
    res.json({ template });
  } catch (error) {
    console.error('Error fetching email template:', error);
    res.status(500).json({ error: 'Failed to fetch email template' });
  }
};

// Создание нового email-шаблона
const createEmailTemplate = async (req, res) => {
  try {
    const { name, subject, html_content, description, category } = req.body;
    const createdBy = req.user.id;
    
    if (!name || !subject || !html_content) {
      return res.status(400).json({ 
        error: 'Name, subject and html_content are required' 
      });
    }
    
    const template = await emailCampaignService.createEmailTemplate(
      { name, subject, html_content, description, category },
      createdBy
    );
    
    res.status(201).json({ 
      message: 'Email template created successfully',
      template 
    });
  } catch (error) {
    console.error('Error creating email template:', error);
    res.status(500).json({ error: 'Failed to create email template' });
  }
};

// Обновление email-шаблона
const updateEmailTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    const { name, subject, html_content, description, category } = req.body;
    
    if (!name || !subject || !html_content) {
      return res.status(400).json({ 
        error: 'Name, subject and html_content are required' 
      });
    }
    
    const template = await emailCampaignService.updateEmailTemplate(templateId, {
      name, subject, html_content, description, category
    });
    
    if (!template) {
      return res.status(404).json({ error: 'Email template not found' });
    }
    
    res.json({ 
      message: 'Email template updated successfully',
      template 
    });
  } catch (error) {
    console.error('Error updating email template:', error);
    res.status(500).json({ error: 'Failed to update email template' });
  }
};

// Удаление email-шаблона
const deleteEmailTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    const template = await emailCampaignService.deleteEmailTemplate(templateId);
    
    if (!template) {
      return res.status(404).json({ error: 'Email template not found' });
    }
    
    res.json({ 
      message: 'Email template deleted successfully',
      template 
    });
  } catch (error) {
    console.error('Error deleting email template:', error);
    res.status(500).json({ error: 'Failed to delete email template' });
  }
};

// Получение всех кампаний рассылки
const getEmailCampaigns = async (req, res) => {
  try {
    const campaigns = await emailCampaignService.getEmailCampaigns();
    res.json({ campaigns });
  } catch (error) {
    console.error('Error fetching email campaigns:', error);
    res.status(500).json({ error: 'Failed to fetch email campaigns' });
  }
};

// Получение кампании по ID
const getEmailCampaignById = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const campaign = await emailCampaignService.getEmailCampaignById(campaignId);
    
    if (!campaign) {
      return res.status(404).json({ error: 'Email campaign not found' });
    }
    
    res.json({ campaign });
  } catch (error) {
    console.error('Error fetching email campaign:', error);
    res.status(500).json({ error: 'Failed to fetch email campaign' });
  }
};

// Создание новой кампании рассылки
const createEmailCampaign = async (req, res) => {
  try {
    const { 
      name, 
      subject, 
      html_content, 
      target_groups, 
      target_emails, 
      scheduled_at 
    } = req.body;
    
    const createdBy = req.user.id;
    
    if (!name || !subject || !html_content) {
      return res.status(400).json({ 
        error: 'Name, subject and html_content are required' 
      });
    }
    
    if ((!target_groups || target_groups.length === 0) && 
        (!target_emails || target_emails.length === 0)) {
      return res.status(400).json({ 
        error: 'At least one target group or specific emails must be specified' 
      });
    }
    
    const campaign = await emailCampaignService.createEmailCampaign({
      name, subject, html_content, target_groups, target_emails, scheduled_at
    }, createdBy);
    
    res.status(201).json({ 
      message: 'Email campaign created successfully',
      campaign 
    });
  } catch (error) {
    console.error('Error creating email campaign:', error);
    res.status(500).json({ error: 'Failed to create email campaign' });
  }
};

// Обновление кампании рассылки
const updateEmailCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { 
      name, 
      subject, 
      html_content, 
      target_groups, 
      target_emails, 
      scheduled_at 
    } = req.body;
    
    if (!name || !subject || !html_content) {
      return res.status(400).json({ 
        error: 'Name, subject and html_content are required' 
      });
    }
    
    // Получаем текущую кампанию для проверки статуса
    const currentCampaign = await emailCampaignService.getEmailCampaignById(campaignId);
    if (!currentCampaign) {
      return res.status(404).json({ error: 'Email campaign not found' });
    }
    
    // Нельзя редактировать кампании, которые уже отправляются или отправлены
    if (['sending', 'completed', 'completed_with_errors'].includes(currentCampaign.status)) {
      return res.status(400).json({ 
        error: 'Cannot edit campaign in current status' 
      });
    }
    
    const campaign = await emailCampaignService.updateEmailCampaign(campaignId, {
      name, subject, html_content, target_groups, target_emails, scheduled_at
    });
    
    res.json({ 
      message: 'Email campaign updated successfully',
      campaign 
    });
  } catch (error) {
    console.error('Error updating email campaign:', error);
    res.status(500).json({ error: 'Failed to update email campaign' });
  }
};

// Выполнение кампании рассылки
const executeEmailCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;
    
    // Проверяем, что кампания существует
    const campaign = await emailCampaignService.getEmailCampaignById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Email campaign not found' });
    }
    
    // Проверяем статус кампании
    if (campaign.status !== 'draft' && campaign.status !== 'scheduled') {
      return res.status(400).json({ 
        error: 'Campaign cannot be executed in current status' 
      });
    }
    
    // Запускаем выполнение в фоне
    emailCampaignService.executeEmailCampaign(campaignId)
      .then(result => {
        console.log(`Campaign ${campaignId} executed successfully:`, result);
      })
      .catch(error => {
        console.error(`Campaign ${campaignId} execution failed:`, error);
      });
    
    res.json({ 
      message: 'Email campaign execution started',
      campaignId 
    });
  } catch (error) {
    console.error('Error starting email campaign execution:', error);
    res.status(500).json({ error: 'Failed to start email campaign execution' });
  }
};

// Отмена кампании рассылки
const cancelEmailCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;
    
    // Проверяем, что кампания существует
    const campaign = await emailCampaignService.getEmailCampaignById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Email campaign not found' });
    }
    
    // Можно отменить только черновики и запланированные кампании
    if (!['draft', 'scheduled'].includes(campaign.status)) {
      return res.status(400).json({ 
        error: 'Cannot cancel campaign in current status' 
      });
    }
    
    const updatedCampaign = await emailCampaignService.updateCampaignStatus(campaignId, 'cancelled');
    
    res.json({ 
      message: 'Email campaign cancelled successfully',
      campaign: updatedCampaign 
    });
  } catch (error) {
    console.error('Error cancelling email campaign:', error);
    res.status(500).json({ error: 'Failed to cancel email campaign' });
  }
};

// Получение статистики кампании
const getCampaignStats = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const stats = await emailCampaignService.getCampaignStats(campaignId);
    res.json({ stats });
  } catch (error) {
    console.error('Error fetching campaign stats:', error);
    res.status(500).json({ error: 'Failed to fetch campaign stats' });
  }
};

// Получение логов кампании
const getCampaignLogs = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { limit = 100, offset = 0 } = req.query;
    
    const logs = await emailCampaignService.getCampaignLogs(
      campaignId, 
      parseInt(limit), 
      parseInt(offset)
    );
    
    res.json({ logs });
  } catch (error) {
    console.error('Error fetching campaign logs:', error);
    res.status(500).json({ error: 'Failed to fetch campaign logs' });
  }
};

// Получение пользователей по группам (для предварительного просмотра)
const getUsersByGroups = async (req, res) => {
  try {
    const { groups } = req.query;
    
    if (!groups || !Array.isArray(groups) || groups.length === 0) {
      return res.status(400).json({ 
        error: 'Groups parameter is required and must be an array' 
      });
    }
    
    const users = await emailCampaignService.getUsersByGroups(groups);
    
    res.json({ 
      users,
      total: users.length,
      groups: groups
    });
  } catch (error) {
    console.error('Error fetching users by groups:', error);
    res.status(500).json({ error: 'Failed to fetch users by groups' });
  }
};

// Получение доступных переменных для шаблонов
const getTemplateVariables = async (req, res) => {
  try {
    const variables = emailCampaignService.getTemplateVariables();
    res.json({ variables });
  } catch (error) {
    console.error('Error fetching template variables:', error);
    res.status(500).json({ error: 'Failed to fetch template variables' });
  }
};

// Тестовая отправка email
const sendTestEmail = async (req, res) => {
  try {
    const { email, subject, html_content } = req.body;
    
    if (!email || !subject || !html_content) {
      return res.status(400).json({ 
        error: 'Email, subject and html_content are required' 
      });
    }
    
    // Отправляем тестовый email
    const result = await emailCampaignService.sendEmailMessage(
      email, 
      subject, 
      html_content, 
      null, // campaignId
      null  // userId
    );
    
    res.json({ 
      message: 'Test email sent successfully',
      messageId: result.messageId
    });
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: 'Failed to send test email' });
  }
};

module.exports = {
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
  getTemplateVariables,
  sendTestEmail
};
