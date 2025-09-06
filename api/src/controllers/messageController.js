const { query } = require('../config/database');
const telegramNotificationService = require('../services/telegramNotificationService');

// Получение списка чатов пользователя
const getChats = async (req, res) => {
  try {
    console.log('🔍 Получение списка чатов...');
    const userId = req.user.id;

    // Получаем все чаты пользователя
    const result = await query(`
      SELECT 
        c.id as chat_id,
        CASE 
          WHEN c.user1_id = $1 THEN c.user2_id
          ELSE c.user1_id
        END as other_user_id,
        u.first_name,
        u.last_name,
        u.avatar_url,
        u.store_name,
        u.role,
        c.updated_at as last_activity,
        (
          SELECT COUNT(*) 
          FROM messages m 
          WHERE m.chat_id = c.id 
          AND m.receiver_id = $1 
          AND m.is_read = false
        ) as unread_count,
        (
          SELECT m.message_text 
          FROM messages m 
          WHERE m.chat_id = c.id
          ORDER BY m.created_at DESC 
          LIMIT 1
        ) as last_message,
        (
          SELECT m.created_at 
          FROM messages m 
          WHERE m.chat_id = c.id
          ORDER BY m.created_at DESC 
          LIMIT 1
        ) as last_message_time,
        (
          SELECT COUNT(DISTINCT b.id)
          FROM bookings b
          WHERE (b.client_id = c.user1_id AND b.seller_id = c.user2_id)
             OR (b.client_id = c.user2_id AND b.seller_id = c.user1_id)
        ) as total_bookings
      FROM chats c
      JOIN users u ON (
        CASE 
          WHEN c.user1_id = $1 THEN c.user2_id
          ELSE c.user1_id
        END = u.id
      )
      WHERE c.user1_id = $1 OR c.user2_id = $1
      ORDER BY c.updated_at DESC
    `, [userId]);

    console.log('✅ Чаты получены:', result.rows.length);

    res.json({
      success: true,
      chats: result.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения чатов:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения списка чатов'
    });
  }
};

// Получение сообщений для конкретного чата
const getMessages = async (req, res) => {
  try {
    console.log('🔍 Получение сообщений...');
    console.log('📋 Параметры запроса:', { chatId: req.params.chatId, userId: req.user.id });
    const { chatId } = req.params; // Теперь это ID чата
    const userId = req.user.id;

    // Проверяем, что пользователь имеет доступ к этому чату
    const chatCheck = await query(`
      SELECT id FROM chats 
      WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)
    `, [chatId, userId]);

    if (chatCheck.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Доступ к чату запрещен'
      });
    }

    // Получаем все сообщения в чате
    console.log('🔍 Выполняем запрос сообщений для чата:', chatId);
    const messagesResult = await query(`
      SELECT 
        m.id,
        m.message_text,
        m.sender_id,
        m.receiver_id,
        m.created_at,
        m.is_read,
        m.booking_id,
        p.title as product_title,
        p.id as product_id,
        b.start_date,
        b.end_date,
        b.status as booking_status,
        b.total_amount,
        u.first_name as sender_first_name,
        u.last_name as sender_last_name
      FROM messages m
      LEFT JOIN bookings b ON m.booking_id = b.id
      LEFT JOIN products p ON b.product_id = p.id
      JOIN users u ON m.sender_id = u.id
      WHERE m.chat_id = $1
      ORDER BY m.created_at ASC
    `, [chatId]);

    console.log('✅ Сообщения получены:', messagesResult.rows.length);
    if (messagesResult.rows.length > 0) {
      console.log('📋 Первое сообщение:', messagesResult.rows[0]);
    }

    res.json({
      success: true,
      messages: messagesResult.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения сообщений:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения сообщений'
    });
  }
};

// Отправка сообщения
const sendMessage = async (req, res) => {
  try {
    console.log('🔍 Отправка сообщения...');
    const { chatId } = req.params; // Теперь это ID чата
    const { message_text, message_type = 'text', booking_id } = req.body; // booking_id опционально
    const senderId = req.user.id;

    if (!message_text || message_text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Текст сообщения не может быть пустым'
      });
    }

    // Проверяем, что пользователь имеет доступ к этому чату
    const chatCheck = await query(`
      SELECT user1_id, user2_id FROM chats 
      WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)
    `, [chatId, senderId]);

    if (chatCheck.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Доступ к чату запрещен'
      });
    }

    const chat = chatCheck.rows[0];
    const receiverId = chat.user1_id === senderId ? chat.user2_id : chat.user1_id;

    // Создаем сообщение
    const result = await query(`
      INSERT INTO messages (chat_id, booking_id, sender_id, receiver_id, message_text, message_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, created_at
    `, [chatId, booking_id, senderId, receiverId, message_text.trim(), message_type]);

    const newMessage = result.rows[0];

    // Обновляем время последней активности чата
    await query(`
      UPDATE chats SET updated_at = NOW() WHERE id = $1
    `, [chatId]);

    // Получаем полную информацию о сообщении
    const messageInfo = await query(`
      SELECT 
        m.id,
        m.sender_id,
        m.receiver_id,
        m.message_text,
        m.message_type,
        m.is_read,
        m.read_at,
        m.created_at,
        m.booking_id,
        p.title as product_title,
        p.id as product_id,
        s.first_name as sender_first_name,
        s.last_name as sender_last_name,
        s.avatar_url as sender_avatar
      FROM messages m
      LEFT JOIN bookings b ON m.booking_id = b.id
      LEFT JOIN products p ON b.product_id = p.id
      JOIN users s ON m.sender_id = s.id
      WHERE m.id = $1
    `, [newMessage.id]);

    console.log('✅ Сообщение отправлено:', newMessage.id);

    // Отправляем Telegram-уведомление о новом сообщении
    try {
      await telegramNotificationService.sendNewMessageNotification(newMessage.id);
      console.log('✅ Telegram-уведомление о новом сообщении отправлено');
    } catch (telegramError) {
      console.error('⚠️ Ошибка отправки Telegram-уведомления:', telegramError);
      // Не прерываем отправку сообщения из-за ошибки уведомления
    }

    res.status(201).json({
      success: true,
      message: messageInfo.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка отправки сообщения:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отправки сообщения'
    });
  }
};

// Получение количества непрочитанных сообщений
const getUnreadCount = async (req, res) => {
  try {
    console.log('🔍 Получение количества непрочитанных сообщений...');
    const userId = req.user.id;

    const result = await query(`
      SELECT COUNT(*) as unread_count
      FROM messages m
      JOIN chats c ON m.chat_id = c.id
      WHERE m.receiver_id = $1 
      AND m.is_read = false
      AND (c.user1_id = $1 OR c.user2_id = $1)
    `, [userId]);

    const unreadCount = parseInt(result.rows[0].unread_count);

    console.log('✅ Непрочитанных сообщений:', unreadCount);

    res.json({
      success: true,
      unread_count: unreadCount
    });

  } catch (error) {
    console.error('❌ Ошибка получения количества непрочитанных сообщений:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения количества непрочитанных сообщений'
    });
  }
};

// Отметить сообщения как прочитанные
const markAsRead = async (req, res) => {
  try {
    console.log('🔍 Отметка сообщений как прочитанных...');
    const { chatId } = req.params; // Теперь это ID чата
    const userId = req.user.id;

    // Отмечаем все сообщения в чате как прочитанные
    const result = await query(`
      UPDATE messages 
      SET is_read = true, read_at = NOW()
      WHERE chat_id = $1 
      AND receiver_id = $2 
      AND is_read = false
      RETURNING id
    `, [chatId, userId]);

    console.log('✅ Отмечено как прочитанных:', result.rows.length);

    res.json({
      success: true,
      marked_count: result.rows.length
    });

  } catch (error) {
    console.error('❌ Ошибка отметки сообщений как прочитанных:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отметки сообщений как прочитанных'
    });
  }
};

// Инициация чата между клиентом и продавцом по товару
const initiateChat = async (req, res) => {
  try {
    console.log('🔍 Инициация чата...');
    const { productId } = req.params;
    const clientId = req.user.id;

    console.log('📋 Параметры:', { productId, clientId, userRole: req.user.role });

    // Проверяем, что пользователь является клиентом
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        error: 'Только клиенты могут инициировать чат с продавцом'
      });
    }

    // Получаем информацию о товаре и продавце
    console.log('🔍 Получение информации о товаре...');
    const productResult = await query(`
      SELECT p.id, p.title, p.seller_id, u.first_name, u.last_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.id = $1 AND p.status = 'active'
    `, [productId]);

    if (productResult.rows.length === 0) {
      console.log('❌ Товар не найден в базе данных');
      return res.status(404).json({
        success: false,
        error: 'Товар не найден или недоступен'
      });
    }

    const product = productResult.rows[0];
    const sellerId = product.seller_id;

    // Проверяем, не является ли клиент продавцом этого товара
    if (clientId === sellerId) {
      return res.status(400).json({
        success: false,
        error: 'Нельзя написать самому себе'
      });
    }

    // Ищем существующий чат между клиентом и продавцом
    console.log('🔍 Поиск существующего чата между пользователями...');
    const existingChat = await query(`
      SELECT id FROM chats 
      WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1)
    `, [clientId, sellerId]);

    let chatId;

    if (existingChat.rows.length > 0) {
      // Используем существующий чат
      chatId = existingChat.rows[0].id;
      console.log('✅ Используем существующий чат:', chatId);
    } else {
      // Создаем новый чат
      const newChat = await query(`
        INSERT INTO chats (user1_id, user2_id)
        VALUES ($1, $2)
        RETURNING id
      `, [clientId, sellerId]);

      chatId = newChat.rows[0].id;
      console.log('✅ Создан новый чат:', chatId);
    }

    console.log('✅ Чат инициирован успешно');

    res.json({
      success: true,
      chat: {
        chat_id: chatId,
        product_title: product.title,
        product_id: product.id,
        first_name: product.first_name,
        last_name: product.last_name
      }
    });

  } catch (error) {
    console.error('❌ Ошибка инициации чата:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка инициации чата'
    });
  }
};

// Создание чата после бронирования
const createChatAfterBooking = async (bookingId) => {
  try {
    console.log('🔍 Создание чата после бронирования:', bookingId);
    
    // Получаем информацию о бронировании
    const bookingResult = await query(`
      SELECT b.id, b.client_id, b.seller_id, p.title as product_title
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1
    `, [bookingId]);

    if (bookingResult.rows.length === 0) {
      console.log('❌ Бронирование не найдено');
      return false;
    }

    const booking = bookingResult.rows[0];
    
    // Ищем или создаем чат между клиентом и продавцом
    let chatResult = await query(`
      SELECT id FROM chats 
      WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1)
    `, [booking.client_id, booking.seller_id]);

    let chatId;
    if (chatResult.rows.length === 0) {
      // Создаем новый чат
      const newChat = await query(`
        INSERT INTO chats (user1_id, user2_id)
        VALUES ($1, $2)
        RETURNING id
      `, [booking.client_id, booking.seller_id]);
      chatId = newChat.rows[0].id;
    } else {
      chatId = chatResult.rows[0].id;
    }
    
    // Создаем приветственное сообщение от системы
    const welcomeMessage = `Новое бронирование: ${booking.product_title}`;
    
    await query(`
      INSERT INTO messages (chat_id, booking_id, sender_id, receiver_id, message_text, message_type)
      VALUES ($1, $2, $3, $4, $5, 'system')
    `, [chatId, bookingId, booking.seller_id, booking.client_id, welcomeMessage]);

    console.log('✅ Чат создан после бронирования с приветственным сообщением');
    return true;
  } catch (error) {
    console.error('❌ Ошибка создания чата после бронирования:', error);
    return false;
  }
};

// Получение логов чата (для администраторов)
const getChatLogs = async (req, res) => {
  try {
    console.log('🔍 Получение логов чата...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа (только администраторы или участники чата)
    const accessCheck = await query(`
      SELECT id FROM bookings 
      WHERE id = $1 AND (client_id = $2 OR seller_id = $2)
    `, [bookingId, userId]);

    if (accessCheck.rows.length === 0 && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Доступ к логам чата запрещен'
      });
    }

    // Получаем логи чата
    const result = await query(`
      SELECT 
        cl.id,
        cl.action,
        cl.message_text,
        cl.metadata,
        cl.created_at,
        u.first_name,
        u.last_name,
        u.email,
        m.id as message_id
      FROM chat_logs cl
      JOIN users u ON cl.user_id = u.id
      LEFT JOIN messages m ON cl.message_id = m.id
      WHERE cl.booking_id = $1
      ORDER BY cl.created_at DESC
      LIMIT 100
    `, [bookingId]);

    console.log('✅ Логи чата получены:', result.rows.length);

    res.json({
      success: true,
      logs: result.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения логов чата:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения логов чата'
    });
  }
};

// Отправка сообщения с изображением
const sendMessageWithImage = async (req, res) => {
  try {
    console.log('🔍 Отправка сообщения с изображением...');
    console.log('📋 Тело запроса:', req.body);
    console.log('👤 Пользователь:', req.user);
    console.log('📁 Файл:', req.file);
    
    const { message_text, chat_id, message_type = 'image', booking_id } = req.body;
    const senderId = req.user.id;
    const imageFile = req.file;

    if (!chat_id) {
      return res.status(400).json({
        success: false,
        error: 'ID чата обязателен'
      });
    }

    if (!imageFile && (!message_text || message_text.trim().length === 0)) {
      return res.status(400).json({
        success: false,
        error: 'Необходимо загрузить изображение или указать текст сообщения'
      });
    }

    // Проверяем, что пользователь имеет доступ к этому чату
    const chatCheck = await query(`
      SELECT user1_id, user2_id FROM chats 
      WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)
    `, [chat_id, senderId]);

    if (chatCheck.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Доступ к чату запрещен'
      });
    }

    const chat = chatCheck.rows[0];
    const receiverId = chat.user1_id === senderId ? chat.user2_id : chat.user1_id;

    // Формируем текст сообщения (если есть изображение, добавляем его путь)
    let finalMessageText = message_text || '';
    if (imageFile) {
      const imagePath = `/uploads/chat-images/${imageFile.filename}`;
      finalMessageText = finalMessageText ? `${finalMessageText}\n[IMAGE:${imagePath}]` : `[IMAGE:${imagePath}]`;
    }

    // Создаем сообщение
    console.log('💾 Сохраняем сообщение в БД:', {
      chat_id,
      booking_id,
      senderId,
      receiverId,
      finalMessageText,
      message_type
    });
    
    const result = await query(`
      INSERT INTO messages (chat_id, booking_id, sender_id, receiver_id, message_text, message_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, created_at
    `, [chat_id, booking_id, senderId, receiverId, finalMessageText, message_type]);
    
    console.log('✅ Сообщение сохранено в БД:', result.rows[0]);

    const newMessage = result.rows[0];

    // Обновляем время последней активности чата
    await query(`
      UPDATE chats SET updated_at = NOW() WHERE id = $1
    `, [chat_id]);

    // Получаем полную информацию о сообщении
    const messageInfo = await query(`
      SELECT 
        m.id,
        m.sender_id,
        m.receiver_id,
        m.message_text,
        m.message_type,
        m.is_read,
        m.read_at,
        m.created_at,
        m.booking_id,
        p.title as product_title,
        p.id as product_id,
        s.first_name as sender_first_name,
        s.last_name as sender_last_name,
        s.avatar_url as sender_avatar
      FROM messages m
      LEFT JOIN bookings b ON m.booking_id = b.id
      LEFT JOIN products p ON b.product_id = p.id
      JOIN users s ON m.sender_id = s.id
      WHERE m.id = $1
    `, [newMessage.id]);

    console.log('✅ Сообщение с изображением отправлено:', newMessage.id);

    // Отправляем Telegram-уведомление о новом сообщении
    try {
      await telegramNotificationService.sendNewMessageNotification(newMessage.id);
      console.log('✅ Telegram-уведомление о новом сообщении с изображением отправлено');
    } catch (telegramError) {
      console.error('⚠️ Ошибка отправки Telegram-уведомления:', telegramError);
      // Не прерываем отправку сообщения из-за ошибки уведомления
    }

    res.status(201).json({
      success: true,
      message: messageInfo.rows[0],
      image_url: imageFile ? `/uploads/chat-images/${imageFile.filename}` : null
    });

  } catch (error) {
    console.error('❌ Ошибка отправки сообщения с изображением:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отправки сообщения с изображением'
    });
  }
};

module.exports = {
  getChats,
  getMessages,
  sendMessage,
  sendMessageWithImage,
  getUnreadCount,
  markAsRead,
  initiateChat,
  createChatAfterBooking,
  getChatLogs
}; 