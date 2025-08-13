const pool = require('../config/database');
const { sendBookingStatusEmailNotification, sendChatMessageEmailNotification, sendReviewEmailNotification } = require('../services/emailService');

// Цветовая схема статусов согласно ТЗ
const STATUS_COLORS = {
  // Начало (красный)
  'draft': '#FF6B6B',
  'pending': '#FF6B6B',
  
  // Подтверждение (оранжевый)
  'rejected': '#FFA726',
  
  // Активная аренда (желтый)
  'confirmed': '#FFD93D',
  'paid': '#FFD93D',
  'ready': '#FFD93D',
  'active': '#FFD93D',
  
  // Возврат (светло-зеленый)
  'completed': '#4ECDC4',
  
  // Завершение (зеленый)
  'cancelled': '#4CAF50',
  'chat_only': '#4CAF50'
};

// Сообщения для разных типов уведомлений
const NOTIFICATION_MESSAGES = {
  'draft': {
    title: 'Черновик создан',
    message: 'Вы начали оформление бронирования товара "{productTitle}"'
  },
  'pending': {
    title: 'Запрос на аренду отправлен', 
    message: 'Ваш запрос на аренду товара "{productTitle}" отправлен продавцу. Ожидайте подтверждения.'
  },
  'rejected': {
    title: 'Бронирование отклонено',
    message: 'Продавец {sellerName} отклонил ваш запрос на аренду товара "{productTitle}". {rejectionReason}'
  },
  'confirmed': {
    title: 'Бронирование подтверждено',
    message: 'Ваша бронь подтверждена! Свяжитесь с {role} для передачи декора.'
  },
  'paid': {
    title: 'Оплата получена',
    message: 'Оплата за бронирование №{bookingId} успешно обработана. Сумма: {amount} ₽'
  },
  'ready': {
    title: 'Товар готов к передаче',
    message: 'Товар "{productTitle}" готов к передаче. Время получения: {pickupTime}'
  },
  'active': {
    title: 'Аренда началась',
    message: 'Аренда началась! Декор у клиента до {end_date}.'
  },
  'completed': {
    title: 'Аренда завершена',
    message: 'Аренда завершена. Вы можете оставить отзыв о {partner}.'
  },
  'cancelled': {
    title: 'Бронирование отменено',
    message: 'Бронь отменена: {reason}'
  },
  'rejected': {
    title: 'Бронирование отклонено',
    message: 'Бронь отклонена: {reason}'
  }
};

// Создание уведомления
const createNotification = async (userId, bookingId, status, metadata = {}) => {
  try {
    const messageTemplate = NOTIFICATION_MESSAGES[status];
    if (!messageTemplate) {
      throw new Error(`Unknown notification status: ${status}`);
    }

    // Заменяем плейсхолдеры в сообщении
    let message = messageTemplate.message;
    Object.keys(metadata).forEach(key => {
      message = message.replace(new RegExp(`{${key}}`, 'g'), metadata[key]);
    });

    const query = `
      INSERT INTO notifications (user_id, booking_id, type, title, message, color_hex, metadata, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      RETURNING *
    `;

    const values = [
      userId,
      bookingId,
      status,
      messageTemplate.title,
      message,
      STATUS_COLORS[status],
      JSON.stringify(metadata)
    ];

    const result = await pool.query(query, values);
    
    // Отправляем email-уведомление
    try {
      await sendEmailNotification(userId, status, {
        type: status,
        message: message,
        ...metadata
      });
    } catch (emailError) {
      console.error('Ошибка отправки email-уведомления:', emailError);
      // Не прерываем создание уведомления, если email не отправился
    }
    
    return result.rows[0];
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Функция для отправки email-уведомлений
const sendEmailNotification = async (userId, status, notificationData) => {
  try {
    // Получаем данные пользователя
    const userQuery = `
      SELECT email, first_name, last_name, notifications_enabled
      FROM users 
      WHERE id = $1
    `;
    
    const userResult = await pool.query(userQuery, [userId]);
    if (userResult.rows.length === 0) {
      console.log(`Пользователь с ID ${userId} не найден`);
      return;
    }
    
    const user = userResult.rows[0];
    
    // Проверяем, включены ли email-уведомления у пользователя
    if (user.notifications_enabled === false) {
      console.log(`Email-уведомления отключены для пользователя ${user.email}`);
      return;
    }
    
    // Проверяем, что у пользователя есть email
    if (!user.email) {
      console.log(`У пользователя ${userId} не указан email`);
      return;
    }
    
    const userName = `${user.first_name} ${user.last_name}`.trim();
    
    // Отправляем email-уведомление в зависимости от типа
    if (['draft', 'pending', 'rejected', 'confirmed', 'paid', 'ready', 'active', 'completed', 'cancelled'].includes(status)) {
      await sendBookingStatusEmailNotification(user.email, userName, notificationData);
    }
    
    console.log(`✅ Email-уведомление о статусе ${status} отправлено на ${user.email}`);
    
  } catch (error) {
    console.error('Ошибка при отправке email-уведомления:', error);
    throw error;
  }
};

// Получение уведомлений пользователя
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    // Показываем последние уведомления каждого типа по бронированию (дедупликация по типу/booking)
    const query = `
      WITH ranked AS (
        SELECT 
          n.*,
          ROW_NUMBER() OVER (PARTITION BY n.booking_id, n.type ORDER BY n.created_at DESC) as rn
        FROM notifications n
        WHERE n.user_id = $1
      )
      SELECT 
        r.id,
        r.booking_id,
        r.type,
        r.title,
        r.message,
        r.color_hex,
        r.metadata,
        r.is_read,
        r.read_at,
        r.created_at,
        b.id as booking_number,
        p.title as product_title,
        seller.first_name || ' ' || seller.last_name as seller_name,
        client.first_name || ' ' || client.last_name as client_name
      FROM ranked r
      LEFT JOIN bookings b ON r.booking_id = b.id
      LEFT JOIN products p ON b.product_id = p.id
      LEFT JOIN users seller ON b.seller_id = seller.id
      LEFT JOIN users client ON b.client_id = client.id
      WHERE r.rn = 1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [userId, limit, offset]);
    
    // Получаем общее количество уведомлений
    const countQuery = 'SELECT COUNT(*) FROM notifications WHERE user_id = $1';
    const countResult = await pool.query(countQuery, [userId]);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      notifications: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// Получение истории уведомлений по заказу
const getBookingNotificationHistory = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем, что пользователь имеет доступ к этому бронированию
    const bookingCheck = `
      SELECT id FROM bookings 
      WHERE id = $1 AND (client_id = $2 OR seller_id = $2)
    `;
    const bookingResult = await pool.query(bookingCheck, [bookingId, userId]);
    
    if (bookingResult.rows.length === 0) {
      return res.status(403).json({ error: 'Access denied to this booking' });
    }

    // Группируем по типу, оставляя самое свежее уведомление каждого типа
    const query = `
      SELECT DISTINCT ON (n.type)
        n.type,
        n.id,
        n.title,
        n.message,
        n.color_hex,
        n.metadata,
        n.created_at,
        n.is_read,
        n.read_at
      FROM notifications n
      WHERE n.booking_id = $1
      ORDER BY n.type, n.created_at DESC
    `;

    const result = await pool.query(query, [bookingId]);
    // Сортируем от свежего к старому после группировки
    const history = result.rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json({ history });
  } catch (error) {
    console.error('Error fetching booking notification history:', error);
    res.status(500).json({ error: 'Failed to fetch notification history' });
  }
};

// Пометить уведомление как прочитанное
const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;

    const query = `
      UPDATE notifications 
      SET is_read = true, read_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [notificationId, userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ notification: result.rows[0] });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

// Пометить все уведомления как прочитанные
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      UPDATE notifications 
      SET is_read = true, read_at = NOW()
      WHERE user_id = $1 AND is_read = false
      RETURNING COUNT(*)
    `;

    const result = await pool.query(query, [userId]);
    res.json({ marked: result.rowCount });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
};

// Удалить уведомление
const deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user.id;

    const query = `
      DELETE FROM notifications 
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [notificationId, userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
};

// Получение количества непрочитанных уведомлений
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT COUNT(*) as unread_count 
      FROM notifications 
      WHERE user_id = $1 AND is_read = false
    `;

    const result = await pool.query(query, [userId]);
    res.json({ unread_count: parseInt(result.rows[0].unread_count) });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
};

// Функция для автоматического создания уведомлений при изменении статуса
const createBookingStatusNotification = async (bookingId, newStatus, additionalData = {}) => {
  try {
    // Получаем данные о бронировании
    const bookingQuery = `
      SELECT 
        b.*,
        p.title as product_title,
        seller.first_name || ' ' || seller.last_name as seller_name,
        client.first_name || ' ' || client.last_name as client_name,
        seller.id as seller_id,
        client.id as client_id
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users seller ON b.seller_id = seller.id
      JOIN users client ON b.client_id = client.id
      WHERE b.id = $1
    `;
    
    const bookingResult = await pool.query(bookingQuery, [bookingId]);
    if (bookingResult.rows.length === 0) {
      throw new Error('Booking not found');
    }

    const booking = bookingResult.rows[0];
    
    // Подготавливаем метаданные для уведомления
    const metadata = {
      bookingId: booking.id,
      booking_number: booking.id.slice(0, 8), // Короткий номер для отображения
      productTitle: booking.product_title,
      product_title: booking.product_title, // Дублируем для совместимости с email шаблоном
      sellerName: booking.seller_name,
      seller_name: booking.seller_name, // Дублируем для совместимости с email шаблоном
      clientName: booking.client_name,
      client_name: booking.client_name, // Дублируем для совместимости с email шаблоном
      deliveryDate: booking.start_date ? new Date(booking.start_date).toLocaleDateString('ru-RU') : '',
      returnDate: booking.end_date ? new Date(booking.end_date).toLocaleDateString('ru-RU') : '',
      end_date: booking.end_date ? new Date(booking.end_date).toLocaleDateString('ru-RU') : '',
      amount: booking.total_amount,
      pickupTime: booking.pickup_time || 'не указано',
      // Роли и партнёр для универсальных шаблонов
      role: newStatus === 'confirmed' ? 'продавцом' : '',
      partner: booking.seller_name || booking.client_name,
      reason: additionalData?.cancellationReason || additionalData?.rejectionReason || '',
      ...additionalData
    };

    // Создаем уведомления для обеих сторон (где это применимо)
    const notifications = [];

    // Уведомление для клиента
    if (['pending', 'rejected', 'confirmed', 'paid', 'ready', 'in_progress', 'completed', 'cancelled'].includes(newStatus)) {
      const clientNotification = await createNotification(booking.client_id, bookingId, newStatus, metadata);
      notifications.push(clientNotification);
    }

    // Уведомление для продавца
    if (['pending', 'confirmed', 'paid', 'in_progress', 'completed', 'cancelled'].includes(newStatus)) {
      // Корректируем сообщение для продавца
      const sellerMetadata = { ...metadata };
      if (newStatus === 'pending') {
        sellerMetadata.message = `Получен новый запрос на аренду товара "${booking.product_title}" от ${booking.client_name}`;
      }
      
      const sellerNotification = await createNotification(booking.seller_id, bookingId, newStatus, sellerMetadata);
      notifications.push(sellerNotification);
    }

    return notifications;
  } catch (error) {
    console.error('Error creating booking status notification:', error);
    throw error;
  }
};

// Обновление настроек email-уведомлений пользователя
const updateEmailNotificationSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notifications_enabled } = req.body;

    const query = `
      UPDATE users 
      SET notifications_enabled = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, email, notifications_enabled
    `;

    const result = await pool.query(query, [notifications_enabled, userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ 
      message: 'Email notification settings updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating email notification settings:', error);
    res.status(500).json({ error: 'Failed to update email notification settings' });
  }
};

// Получение настроек email-уведомлений пользователя
const getEmailNotificationSettings = async (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT id, email, notifications_enabled
      FROM users 
      WHERE id = $1
    `;

    const result = await pool.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ 
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching email notification settings:', error);
    res.status(500).json({ error: 'Failed to fetch email notification settings' });
  }
};

// Тестовая отправка email-уведомления
const sendTestEmailNotification = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Получаем данные пользователя
    const userQuery = `
      SELECT email, first_name, last_name
      FROM users 
      WHERE id = $1
    `;
    
    const userResult = await pool.query(userQuery, [userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = userResult.rows[0];
    
    if (!user.email) {
      return res.status(400).json({ error: 'User email not found' });
    }
    
    // Отправляем тестовое email-уведомление
    await sendBookingStatusEmailNotification(user.email, `${user.first_name} ${user.last_name}`, {
      type: 'test',
      message: 'Это тестовое email-уведомление для проверки настроек.',
      booking_number: 'TEST123',
      product_title: 'Тестовый товар',
      seller_name: 'Тестовый продавец',
      client_name: 'Тестовый клиент',
      amount: '1000',
      deliveryDate: new Date().toLocaleDateString('ru-RU'),
      returnDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('ru-RU')
    });
    
    res.json({ 
      message: 'Test email notification sent successfully',
      email: user.email
    });
  } catch (error) {
    console.error('Error sending test email notification:', error);
    res.status(500).json({ error: 'Failed to send test email notification' });
  }
};

module.exports = {
  createNotification,
  createBookingStatusNotification,
  getUserNotifications,
  getBookingNotificationHistory,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  updateEmailNotificationSettings,
  getEmailNotificationSettings,
  sendTestEmailNotification,
  STATUS_COLORS,
  NOTIFICATION_MESSAGES
};