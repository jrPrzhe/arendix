const pool = require('../config/database');
const Handlebars = require('handlebars');
const nodemailer = require('nodemailer');

// Регистрация хелперов для Handlebars
Handlebars.registerHelper('if', function(conditional, options) {
  if (conditional) {
    return options.fn(this);
  } else {
    return options.inverse(this);
  }
});

// Получение всех email-шаблонов
const getEmailTemplates = async () => {
  try {
    const query = `
      SELECT id, name, subject, html_content, description, category, is_active, created_at, updated_at
      FROM email_templates 
      WHERE is_active = true 
      ORDER BY category, name
    `;
    
    const result = await pool.query(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching email templates:', error);
    throw error;
  }
};

// Получение email-шаблона по ID
const getEmailTemplateById = async (templateId) => {
  try {
    const query = `
      SELECT id, name, subject, html_content, description, category, is_active, created_at, updated_at
      FROM email_templates 
      WHERE id = $1 AND is_active = true
    `;
    
    const result = await pool.query(query, [templateId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error fetching email template:', error);
    throw error;
  }
};

// Создание нового email-шаблона
const createEmailTemplate = async (templateData, createdBy) => {
  try {
    const query = `
      INSERT INTO email_templates (name, subject, html_content, description, category, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      templateData.name,
      templateData.subject,
      templateData.html_content,
      templateData.description || '',
      templateData.category || 'general',
      createdBy
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating email template:', error);
    throw error;
  }
};

// Обновление email-шаблона
const updateEmailTemplate = async (templateId, templateData) => {
  try {
    const query = `
      UPDATE email_templates 
      SET name = $1, subject = $2, html_content = $3, description = $4, category = $5, updated_at = NOW()
      WHERE id = $6
      RETURNING *
    `;
    
    const values = [
      templateData.name,
      templateData.subject,
      templateData.html_content,
      templateData.description || '',
      templateData.category || 'general',
      templateId
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error updating email template:', error);
    throw error;
  }
};

// Обновление кампании рассылки
const updateEmailCampaign = async (campaignId, campaignData) => {
  try {
    const query = `
      UPDATE email_campaigns 
      SET name = $1, subject = $2, html_content = $3, target_groups = $4, target_emails = $5, 
          scheduled_at = $6, updated_at = NOW()
      WHERE id = $7
      RETURNING *
    `;
    
    const values = [
      campaignData.name,
      campaignData.subject,
      campaignData.html_content,
      campaignData.target_groups || [],
      campaignData.target_emails || [],
      campaignData.scheduled_at || null,
      campaignId
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error updating email campaign:', error);
    throw error;
  }
};

// Удаление email-шаблона
const deleteEmailTemplate = async (templateId) => {
  try {
    const query = `
      UPDATE email_templates 
      SET is_active = false, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await pool.query(query, [templateId]);
    return result.rows[0];
  } catch (error) {
    console.error('Error deleting email template:', error);
    throw error;
  }
};

// Получение пользователей по группам
const getUsersByGroups = async (targetGroups) => {
  try {
    let query = `
      SELECT id, email, first_name, last_name, role, notifications_enabled
      FROM users 
      WHERE email_verified = true AND notifications_enabled = true
    `;
    
    const conditions = [];
    const values = [];
    let paramIndex = 1;
    
    if (targetGroups.includes('clients')) {
      conditions.push(`role = $${paramIndex}`);
      values.push('client');
      paramIndex++;
    }
    
    if (targetGroups.includes('sellers')) {
      conditions.push(`role = $${paramIndex}`);
      values.push('seller');
      paramIndex++;
    }
    
    if (targetGroups.includes('admins')) {
      conditions.push(`role = $${paramIndex}`);
      values.push('admin');
      paramIndex++;
    }
    
    if (conditions.length > 0) {
      query += ` AND (${conditions.join(' OR ')})`;
    }
    
    query += ` ORDER BY role, first_name, last_name`;
    
    const result = await pool.query(query, values);
    return result.rows;
  } catch (error) {
    console.error('Error fetching users by groups:', error);
    throw error;
  }
};

// Создание кампании рассылки
const createEmailCampaign = async (campaignData, createdBy) => {
  try {
    const query = `
      INSERT INTO email_campaigns (
        name, subject, html_content, target_groups, target_emails, 
        scheduled_at, created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      campaignData.name,
      campaignData.subject,
      campaignData.html_content,
      campaignData.target_groups || [],
      campaignData.target_emails || [],
      campaignData.scheduled_at || null,
      createdBy
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating email campaign:', error);
    throw error;
  }
};

// Получение всех кампаний
const getEmailCampaigns = async () => {
  try {
    const query = `
      SELECT 
        ec.*,
        u.first_name || ' ' || u.last_name as created_by_name
      FROM email_campaigns ec
      LEFT JOIN users u ON ec.created_by = u.id
      ORDER BY ec.created_at DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching email campaigns:', error);
    throw error;
  }
};

// Получение кампании по ID
const getEmailCampaignById = async (campaignId) => {
  try {
    const query = `
      SELECT 
        ec.*,
        u.first_name || ' ' || u.last_name as created_by_name
      FROM email_campaigns ec
      LEFT JOIN users u ON ec.created_by = u.id
      WHERE ec.id = $1
    `;
    
    const result = await pool.query(query, [campaignId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error fetching email campaign:', error);
    throw error;
  }
};

// Обновление статуса кампании
const updateCampaignStatus = async (campaignId, status, additionalData = {}) => {
  try {
    let query = `
      UPDATE email_campaigns 
      SET status = $1, updated_at = NOW()
    `;
    
    const values = [status];
    let paramIndex = 2;
    
    if (additionalData.sent_at) {
      query += `, sent_at = $${paramIndex}`;
      values.push(additionalData.sent_at);
      paramIndex++;
    }
    
    if (additionalData.total_recipients !== undefined) {
      query += `, total_recipients = $${paramIndex}`;
      values.push(additionalData.total_recipients);
      paramIndex++;
    }
    
    if (additionalData.sent_count !== undefined) {
      query += `, sent_count = $${paramIndex}`;
      values.push(additionalData.sent_count);
      paramIndex++;
    }
    
    if (additionalData.failed_count !== undefined) {
      query += `, failed_count = $${paramIndex}`;
      values.push(additionalData.failed_count);
      paramIndex++;
    }
    
    query += ` WHERE id = $${paramIndex} RETURNING *`;
    values.push(campaignId);
    
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error updating campaign status:', error);
    throw error;
  }
};

// Создание транспорта для отправки email
const createTransporter = async () => {
  // Принудительно использовать Ethereal, если указано в ENV
  if (
    (process.env.EMAIL_TRANSPORT && process.env.EMAIL_TRANSPORT.toLowerCase() === 'ethereal') ||
    process.env.FORCE_ETHEREAL === 'true'
  ) {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }
  
  // Если заданы явные SMTP/почтовые параметры — используем их
  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    // Поддержка Gmail через service, иначе используем generic SMTP
    if ((process.env.EMAIL_SERVICE || '').toLowerCase() === 'gmail') {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
    }

    return nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  // Для разработки — автоматически создаём Ethereal аккаунт
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
};

// Отправка email-сообщения
const sendEmailMessage = async (email, subject, htmlContent, campaignId, userId) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'topbloggirs@gmail.com',
      to: email,
      subject: subject,
      html: htmlContent
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    // Логируем успешную отправку
    await logEmailCampaign(campaignId, userId, email, 'sent', null, info.messageId);
    
    return info;
  } catch (error) {
    console.error(`Error sending email to ${email}:`, error);
    
    // Логируем ошибку
    await logEmailCampaign(campaignId, userId, email, 'failed', error.message);
    
    throw error;
  }
};

// Логирование отправки email
const logEmailCampaign = async (campaignId, userId, email, status, errorMessage, messageId) => {
  try {
    const query = `
      INSERT INTO email_campaign_logs (campaign_id, user_id, email, status, error_message, message_id)
      VALUES ($1, $2, $3, $4, $5, $6)
    `;
    
    await pool.query(query, [campaignId, userId, email, status, errorMessage, messageId]);
  } catch (error) {
    console.error('Error logging email campaign:', error);
  }
};

// Выполнение рассылки кампании
const executeEmailCampaign = async (campaignId) => {
  try {
    const campaign = await getEmailCampaignById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }
    
    if (campaign.status !== 'draft' && campaign.status !== 'scheduled') {
      throw new Error('Campaign cannot be executed in current status');
    }
    
    // Обновляем статус на "отправка"
    await updateCampaignStatus(campaignId, 'sending');
    
    // Получаем получателей
    let recipients = [];
    
    if (campaign.target_groups && campaign.target_groups.length > 0) {
      const groupRecipients = await getUsersByGroups(campaign.target_groups);
      recipients = groupRecipients;
    }
    
    if (campaign.target_emails && campaign.target_emails.length > 0) {
      // Добавляем конкретные email адреса
      for (const email of campaign.target_emails) {
        if (!recipients.find(r => r.email === email)) {
          recipients.push({ email, first_name: '', last_name: '', role: 'external' });
        }
      }
    }
    
    if (recipients.length === 0) {
      throw new Error('No recipients found for campaign');
    }
    
    // Обновляем общее количество получателей
    await updateCampaignStatus(campaignId, 'sending', { total_recipients: recipients.length });
    
    // Компилируем шаблон
    const template = Handlebars.compile(campaign.html_content);
    
    let sentCount = 0;
    let failedCount = 0;
    
    // Отправляем email каждому получателю
    for (const recipient of recipients) {
      try {
        // Получаем данные пользователя для шаблона
        const userTemplateData = await getUserTemplateData(recipient.id);
        
        // Подготавливаем данные для шаблона
        const templateData = {
          ...userTemplateData,
          campaign: {
            name: campaign.name,
            subject: campaign.subject,
            created_at: campaign.created_at
          },
          // Дополнительные данные для совместимости
          user_name: userTemplateData?.user?.name || 'Уважаемый пользователь',
          frontend_url: process.env.FRONTEND_URL || 'http://localhost:3000',
          email_from: process.env.EMAIL_FROM || 'topbloggirs@gmail.com',
          campaign_title: campaign.name,
          campaign_content: campaign.html_content
        };
        
        // Рендерим HTML с данными
        const htmlContent = template(templateData);
        
        // Отправляем email
        await sendEmailMessage(
          recipient.email,
          campaign.subject,
          htmlContent,
          campaignId,
          recipient.id
        );
        
        sentCount++;
        
        // Небольшая задержка между отправками
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error(`Failed to send email to ${recipient.email}:`, error);
        failedCount++;
      }
    }
    
    // Обновляем финальный статус
    const finalStatus = failedCount === 0 ? 'completed' : 'completed_with_errors';
    await updateCampaignStatus(campaignId, finalStatus, {
      sent_count: sentCount,
      failed_count: failedCount
    });
    
    console.log(`✅ Campaign ${campaign.name} completed: ${sentCount} sent, ${failedCount} failed`);
    
    return { sentCount, failedCount, totalRecipients: recipients.length };
    
  } catch (error) {
    console.error(`❌ Error executing campaign ${campaignId}:`, error);
    
    // Обновляем статус на "ошибка"
    await updateCampaignStatus(campaignId, 'failed');
    
    throw error;
  }
};

// Получение статистики кампании
const getCampaignStats = async (campaignId) => {
  try {
    const query = `
      SELECT 
        status,
        COUNT(*) as count
      FROM email_campaign_logs 
      WHERE campaign_id = $1 
      GROUP BY status
    `;
    
    const result = await pool.query(query, [campaignId]);
    
    const stats = {
      sent: 0,
      failed: 0,
      total: 0
    };
    
    result.rows.forEach(row => {
      stats[row.status] = parseInt(row.count);
      stats.total += parseInt(row.count);
    });
    
    return stats;
  } catch (error) {
    console.error('Error fetching campaign stats:', error);
    throw error;
  }
};

// Получение логов кампании
const getCampaignLogs = async (campaignId, limit = 100, offset = 0) => {
  try {
    const query = `
      SELECT 
        ecl.*,
        u.first_name || ' ' || u.last_name as user_name
      FROM email_campaign_logs ecl
      LEFT JOIN users u ON ecl.user_id = u.id
      WHERE ecl.campaign_id = $1
      ORDER BY ecl.sent_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await pool.query(query, [campaignId, limit, offset]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching campaign logs:', error);
    throw error;
  }
};

// Получение доступных переменных для шаблонов
const getTemplateVariables = () => {
  return {
    user: {
      name: 'Имя пользователя',
      first_name: 'Имя',
      last_name: 'Фамилия',
      email: 'Email адрес',
      role: 'Роль (клиент/продавец)',
      created_at: 'Дата регистрации'
    },
    platform: {
      name: 'Название платформы',
      url: 'URL платформы',
      support_email: 'Email поддержки'
    },
    metrics: {
      active_bookings: 'Количество активных заказов',
      total_bookings: 'Общее количество заказов',
      completed_bookings: 'Завершенные заказы',
      total_spent: 'Общая сумма потраченная на платформе',
      last_activity: 'Последняя активность',
      registration_date: 'Дата регистрации'
    },
    campaign: {
      name: 'Название кампании',
      subject: 'Тема письма',
      created_at: 'Дата создания кампании'
    }
  };
};

// Получение данных пользователя для шаблона
const getUserTemplateData = async (userId) => {
  try {
    // Основные данные пользователя
    const userQuery = `
      SELECT 
        u.id, u.first_name, u.last_name, u.email, u.role, u.created_at,
        u.email_verified, u.notifications_enabled
      FROM users u 
      WHERE u.id = $1
    `;
    const userResult = await pool.query(userQuery, [userId]);
    const user = userResult.rows[0];
    
    if (!user) return null;
    
    // Статистика по заказам (если это клиент)
    let bookingStats = {};
    if (user.role === 'client') {
      const bookingQuery = `
        SELECT 
          COUNT(*) as total_bookings,
          COUNT(CASE WHEN status IN ('active', 'pending', 'confirmed', 'paid', 'ready') THEN 1 END) as active_bookings,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_bookings,
          COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as total_spent
        FROM bookings 
        WHERE user_id = $1
      `;
      const bookingResult = await pool.query(bookingQuery, [userId]);
      bookingStats = bookingResult.rows[0];
    }
    
    // Статистика по товарам (если это продавец)
    let productStats = {};
    if (user.role === 'seller') {
      const productQuery = `
        SELECT 
          COUNT(*) as total_products,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active_products,
          COUNT(CASE WHEN status = 'archived' THEN 1 END) as archived_products
        FROM products 
        WHERE seller_id = $1
      `;
      const productResult = await pool.query(productQuery, [userId]);
      productStats = productResult.rows[0];
    }
    
    // Последняя активность
    const lastActivityQuery = `
      SELECT 
        GREATEST(
          COALESCE(u.updated_at, u.created_at),
          COALESCE((SELECT MAX(created_at) FROM bookings WHERE user_id = $1), '1970-01-01'),
          COALESCE((SELECT MAX(created_at) FROM products WHERE seller_id = $1), '1970-01-01')
        ) as last_activity
      FROM users u 
      WHERE u.id = $1
    `;
    const lastActivityResult = await pool.query(lastActivityQuery, [userId]);
    const lastActivity = lastActivityResult.rows[0]?.last_activity;
    
    return {
      user: {
        id: user.id,
        name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Пользователь',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        email_verified: user.email_verified,
        notifications_enabled: user.notifications_enabled
      },
      platform: {
        name: 'Arendix',
        url: process.env.FRONTEND_URL || 'http://localhost:3000',
        support_email: process.env.EMAIL_FROM || 'topbloggirs@gmail.com'
      },
      metrics: {
        active_bookings: bookingStats.active_bookings || 0,
        total_bookings: bookingStats.total_bookings || 0,
        completed_bookings: bookingStats.completed_bookings || 0,
        total_spent: bookingStats.total_spent || 0,
        total_products: productStats.total_products || 0,
        active_products: productStats.active_products || 0,
        last_activity: lastActivity
      }
    };
  } catch (error) {
    console.error('Error getting user template data:', error);
    return null;
  }
};

module.exports = {
  getEmailTemplates,
  getEmailTemplateById,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
  updateEmailCampaign,
  getUsersByGroups,
  createEmailCampaign,
  getEmailCampaigns,
  getEmailCampaignById,
  updateCampaignStatus,
  executeEmailCampaign,
  getCampaignStats,
  getCampaignLogs,
  getTemplateVariables,
  getUserTemplateData
};
