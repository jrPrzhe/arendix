const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const requireClient = requireRole(['client']);

// Определение колонки для URL изображений
let productImagesUrlColumn = null;
async function resolveProductImagesUrlColumn() {
  if (productImagesUrlColumn) return productImagesUrlColumn;
  try {
    const res = await query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'product_images'
        AND column_name IN ('image_url', 'image_path')
      ORDER BY CASE WHEN column_name = 'image_url' THEN 0 ELSE 1 END
      LIMIT 1
    `);
    productImagesUrlColumn = res.rows[0]?.column_name || 'image_url';
  } catch (e) {
    productImagesUrlColumn = 'image_url';
  }
  return productImagesUrlColumn;
}

// Получение статистики клиента
router.get('/stats', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;

    const statsResult = await query(`
      SELECT 
        (SELECT COUNT(*) FROM bookings WHERE client_id = $1) as total_bookings,
        (SELECT COUNT(*) FROM bookings WHERE client_id = $1 AND status IN ('in_progress', 'confirmed', 'ready', 'paid')) as active_bookings,
        (SELECT COUNT(*) FROM bookings WHERE client_id = $1 AND status = 'completed') as completed_bookings,
        (SELECT COUNT(*) FROM bookings WHERE client_id = $1 AND status = 'cancelled') as cancelled_bookings,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE client_id = $1 AND status = 'completed') as total_spent,
        (SELECT COUNT(*) FROM favorites WHERE user_id = $1) as total_favorites,
        (SELECT COUNT(*) FROM reviews WHERE reviewer_id = $1) as total_reviews
    `, [clientId]);

    // Статистика за последние 30 дней
    const monthlyStats = await query(`
      SELECT 
        DATE(b.created_at) as date,
        COUNT(b.id) as bookings_count,
        COALESCE(SUM(b.total_amount), 0) as daily_spent
      FROM bookings b
      WHERE b.client_id = $1 
        AND b.created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(b.created_at)
      ORDER BY date DESC
    `, [clientId]);

    // Статистика активности клиента по дням (просмотры через фавориты и бронирования)
    const dailyActivityStats = await query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as activity_count
      FROM (
        SELECT created_at FROM bookings WHERE client_id = $1
        UNION ALL
        SELECT created_at FROM favorites WHERE user_id = $1
      ) activities
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `, [clientId]);

    // Последние заказы
    const recentBookings = await query(`
      SELECT 
        b.id,
        b.start_date,
        b.end_date,
        b.total_amount,
        b.status,
        b.created_at,
        p.title as product_name,
        p.price_per_day as product_price,
        CONCAT(u.first_name, ' ', u.last_name) as seller_name
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE b.client_id = $1
      ORDER BY b.created_at DESC
      LIMIT 5
    `, [clientId]);

    res.json({
      success: true,
      stats: statsResult.rows[0],
      monthlyStats: monthlyStats.rows,
      dailyActivityStats: dailyActivityStats.rows,
      recentBookings: recentBookings.rows
    });
  } catch (error) {
    console.error('Ошибка получения статистики клиента:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения статистики' });
  }
});

// Получение бронирований клиента
router.get('/bookings', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { page = 1, limit = 10, status = '' } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'b.client_id = $1';
    const params = [clientId];

    if (status) {
      whereClause += ' AND b.status = $2';
      params.push(status);
    }

    const bookingsResult = await query(`
      SELECT 
        b.id,
        b.start_date,
        b.end_date,
        b.total_amount,
        b.deposit_amount,
        b.status,
        b.created_at,
        b.updated_at,
        b.client_agreement_accepted,
        b.client_agreement_accepted_at,
        b.seller_agreement_accepted,
        b.seller_agreement_accepted_at,
        b.agreement_terms,
        b.agreement_version,
        b.contract_type,
        b.delivery_type,
        b.delivery_address,
        b.delivery_cost,
        b.client_contract_data,
        b.seller_contract_data,
        p.id as product_id,
        p.title as product_name,
        p.price_per_day as product_price,
        c.name as category_name,
        u.id as seller_id,
        CONCAT(u.first_name, ' ', u.last_name) as seller_name,
        u.first_name as seller_first_name,
        u.last_name as seller_last_name,
        u.email as seller_email,
        u.phone as seller_phone,
        client_user.first_name as client_first_name,
        client_user.last_name as client_last_name,
        client_user.email as client_email,
        client_user.phone as client_phone,
        (SELECT COUNT(*) FROM messages WHERE booking_id = b.id) as messages_count,
        (SELECT COUNT(*) FROM messages WHERE booking_id = b.id AND sender_id != $1 AND is_read = false) as unread_messages
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.seller_id = u.id
      JOIN users client_user ON b.client_id = client_user.id
      WHERE ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    // Общее количество бронирований
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM bookings b
      WHERE ${whereClause}
    `, params);

    res.json({
      success: true,
      bookings: bookingsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения бронирований клиента:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения бронирований' });
  }
});

// Получение деталей конкретного бронирования
router.get('/bookings/:id', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { id } = req.params;

    const bookingResult = await query(`
      SELECT 
        b.id,
        b.start_date,
        b.end_date,
        b.total_amount,
        b.deposit_amount,
        b.status,
        b.created_at,
        b.updated_at,
        b.client_agreement_accepted,
        b.client_agreement_accepted_at,
        b.seller_agreement_accepted,
        b.seller_agreement_accepted_at,
        b.agreement_terms,
        b.agreement_version,
        b.contract_type,
        b.delivery_type,
        b.delivery_address,
        b.delivery_cost,
        b.client_contract_data,
        b.seller_contract_data,
        p.id as product_id,
        p.title as product_name,
        p.description as product_description,
        p.price_per_day as product_price,
        p.pickup_address,
        p.rules,
        p.features,
        c.name as category_name,
        u.id as seller_id,
        CONCAT(u.first_name, ' ', u.last_name) as seller_name,
        u.first_name as seller_first_name,
        u.last_name as seller_last_name,
        u.email as seller_email,
        u.phone as seller_phone,
        client_user.first_name as client_first_name,
        client_user.last_name as client_last_name,
        client_user.email as client_email,
        client_user.phone as client_phone,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.seller_id = u.id
      JOIN users client_user ON b.client_id = client_user.id
      WHERE b.id = $1 AND b.client_id = $2
    `, [id, clientId]);

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Бронирование не найдено' });
    }

    // Получение изображений товара
    const col = await resolveProductImagesUrlColumn();
    const imagesResult = await query(`
      SELECT id, ${col} as image_url, is_primary
      FROM product_images 
      WHERE product_id = $1
      ORDER BY is_primary DESC, created_at ASC
    `, [bookingResult.rows[0].product_id]);

    res.json({
      success: true,
      booking: bookingResult.rows[0],
      images: imagesResult.rows
    });
  } catch (error) {
    console.error('Ошибка получения деталей бронирования:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения деталей бронирования' });
  }
});

// Отмена бронирования
router.patch('/bookings/:id/cancel', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { id } = req.params;
    const { reason } = req.body;

    // Проверка, что бронирование принадлежит клиенту
    const bookingCheck = await query(`
      SELECT id, status, total_amount, deposit_amount
      FROM bookings 
      WHERE id = $1 AND client_id = $2
    `, [id, clientId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Бронирование не найдено' });
    }

    const booking = bookingCheck.rows[0];
    
    // Проверка бизнес-логики отмены
    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return res.status(400).json({ 
        success: false, 
        error: 'Нельзя отменить завершенное или уже отмененное бронирование' 
      });
    }

    if (booking.status === 'in_progress') {
      return res.status(400).json({ 
        success: false, 
        error: 'Нельзя отменить активное бронирование' 
      });
    }

    const result = await query(`
      UPDATE bookings 
      SET status = 'cancelled', updated_at = NOW()
      WHERE id = $1 AND client_id = $2
      RETURNING id, status, updated_at
    `, [id, clientId]);

    res.json({
      success: true,
      booking: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка отмены бронирования:', error);
    res.status(500).json({ success: false, error: 'Ошибка отмены бронирования' });
  }
});

// Обновление статуса бронирования
router.patch('/bookings/:id/status', authenticateToken, requireClient, async (req, res) => {
  try {
    const { updateBookingStatus } = require('../controllers/bookingController');
    await updateBookingStatus(req, res);
  } catch (error) {
    console.error('Ошибка обновления статуса бронирования:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления статуса бронирования' });
  }
});

// Получение избранных товаров клиента
router.get('/favorites', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const favoritesResult = await query(`
      SELECT 
        f.id as favorite_id,
        f.created_at as added_at,
        p.id as product_id,
        p.title,
        p.description,
        p.price,
        p.status,
        c.name as category_name,
        CONCAT(u.first_name, ' ', u.last_name) as seller_name,
        u.email as seller_email,
        city.name as seller_city,
        city.region as seller_region,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as main_image
      FROM favorites f
      JOIN products p ON f.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.seller_id = u.id
      LEFT JOIN seller_store_settings sss ON u.id = sss.seller_id
      LEFT JOIN cities city ON sss.city_id = city.id
      WHERE f.user_id = $1 AND p.status = 'active'
      ORDER BY f.created_at DESC
      LIMIT $2 OFFSET $3
    `, [clientId, limit, offset]);

    // Общее количество избранных
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM favorites f
      JOIN products p ON f.product_id = p.id
      WHERE f.user_id = $1 AND p.status = 'active'
    `, [clientId]);

    res.json({
      success: true,
      favorites: favoritesResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения избранных товаров:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения избранных товаров' });
  }
});

// Добавление товара в избранное
router.post('/favorites/:productId', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { productId } = req.params;

    // Проверка существования товара
    const productCheck = await query(
      'SELECT id, title FROM products WHERE id = $1 AND status = $2',
      [productId, 'active']
    );

    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Товар не найден или недоступен' });
    }

    // Проверка, что товар уже не в избранном
    const existingFavorite = await query(
      'SELECT id FROM favorites WHERE user_id = $1 AND product_id = $2',
      [clientId, productId]
    );

    if (existingFavorite.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Товар уже в избранном' });
    }

    const result = await query(`
      INSERT INTO favorites (user_id, product_id)
      VALUES ($1, $2)
      RETURNING id, created_at
    `, [clientId, productId]);

    res.json({
      success: true,
      favorite: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка добавления в избранное:', error);
    res.status(500).json({ success: false, error: 'Ошибка добавления в избранное' });
  }
});

// Удаление товара из избранного
router.delete('/favorites/:productId', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { productId } = req.params;

    const result = await query(`
      DELETE FROM favorites 
      WHERE user_id = $1 AND product_id = $2
      RETURNING id
    `, [clientId, productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Товар не найден в избранном' });
    }

    res.json({
      success: true,
      message: 'Товар удален из избранного'
    });
  } catch (error) {
    console.error('Ошибка удаления из избранного:', error);
    res.status(500).json({ success: false, error: 'Ошибка удаления из избранного' });
  }
});

// Получение сообщений клиента
router.get('/messages', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    // Получение диалогов клиента
    const dialogsResult = await query(`
      SELECT DISTINCT
        b.id as booking_id,
        b.status as booking_status,
        CONCAT(u.first_name, ' ', u.last_name) as seller_name,
        u.email as seller_email,
        p.title as product_name,
        (
          SELECT m.content 
          FROM messages m 
          WHERE m.booking_id = b.id 
          ORDER BY m.created_at DESC 
          LIMIT 1
        ) as last_message,
        (
          SELECT m.created_at 
          FROM messages m 
          WHERE m.booking_id = b.id 
          ORDER BY m.created_at DESC 
          LIMIT 1
        ) as last_message_time,
        (
          SELECT COUNT(*) 
          FROM messages m 
          WHERE m.booking_id = b.id 
            AND m.sender_id != $1 
            AND m.is_read = false
        ) as unread_count
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE b.user_id = $1
      ORDER BY last_message_time DESC NULLS LAST
      LIMIT $2 OFFSET $3
    `, [clientId, limit, offset]);

    // Общее количество диалогов
    const countResult = await query(`
      SELECT COUNT(DISTINCT b.id) as total
      FROM bookings b
      WHERE b.user_id = $1
    `, [clientId]);

    res.json({
      success: true,
      dialogs: dialogsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения сообщений:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения сообщений' });
  }
});

// Получение истории сообщений для конкретного заказа
router.get('/messages/:bookingId', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { bookingId } = req.params;

    // Проверка, что заказ принадлежит клиенту
    const bookingCheck = await query(`
      SELECT b.id, p.title as product_name, CONCAT(u.first_name, ' ', u.last_name) as seller_name
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE b.id = $1 AND b.user_id = $2
    `, [bookingId, clientId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Заказ не найден' });
    }

    // Получение сообщений
    const messagesResult = await query(`
      SELECT 
        m.id,
        m.content,
        m.sender_id,
        m.is_read,
        m.created_at,
        CONCAT(u.first_name, ' ', u.last_name) as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.booking_id = $1
      ORDER BY m.created_at ASC
    `, [bookingId]);

    // Отметка сообщений как прочитанные
    await query(`
      UPDATE messages 
      SET is_read = true 
      WHERE booking_id = $1 AND sender_id != $2 AND is_read = false
    `, [bookingId, clientId]);

    res.json({
      success: true,
      booking: bookingCheck.rows[0],
      messages: messagesResult.rows
    });
  } catch (error) {
    console.error('Ошибка получения истории сообщений:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения истории сообщений' });
  }
});

// Отправка сообщения
router.post('/messages/:bookingId', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { bookingId } = req.params;
    const { content } = req.body;

    // Проверка, что заказ принадлежит клиенту
    const bookingCheck = await query(`
      SELECT b.id FROM bookings b
      WHERE b.id = $1 AND b.user_id = $2
    `, [bookingId, clientId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Заказ не найден' });
    }

    // Создание сообщения
    const result = await query(`
      INSERT INTO messages (booking_id, sender_id, content)
      VALUES ($1, $2, $3)
      RETURNING id, content, created_at
    `, [bookingId, clientId, content]);

    res.json({
      success: true,
      message: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка отправки сообщения:', error);
    res.status(500).json({ success: false, error: 'Ошибка отправки сообщения' });
  }
});

// Получение отзывов клиента
router.get('/reviews', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const reviewsResult = await query(`
      SELECT 
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        r.updated_at,
        p.id as product_id,
        p.title as product_name,
        CONCAT(u.first_name, ' ', u.last_name) as seller_name,
        b.id as booking_id,
        b.start_date,
        b.end_date
      FROM reviews r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `, [clientId, limit, offset]);

    // Общее количество отзывов
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM reviews r
      WHERE r.user_id = $1
    `, [clientId]);

    res.json({
      success: true,
      reviews: reviewsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения отзывов:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения отзывов' });
  }
});

// Создание отзыва
router.post('/reviews', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { booking_id, rating, comment } = req.body;

    // Проверка, что бронирование принадлежит клиенту и завершено
    const bookingCheck = await query(`
      SELECT b.id, b.status, p.title as product_name, p.seller_id
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1 AND b.user_id = $2
    `, [booking_id, clientId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Бронирование не найдено' });
    }

    if (bookingCheck.rows[0].status !== 'completed') {
      return res.status(400).json({ 
        success: false, 
        error: 'Отзыв можно оставить только после завершения аренды' 
      });
    }

    // Проверка, что отзыв еще не оставлен
    const existingReview = await query(
      'SELECT id FROM reviews WHERE booking_id = $1',
      [booking_id]
    );

    if (existingReview.rows.length > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Отзыв для этого бронирования уже оставлен' 
      });
    }

    const result = await query(`
      INSERT INTO reviews (booking_id, user_id, rating, comment)
      VALUES ($1, $2, $3, $4)
      RETURNING id, rating, comment, created_at
    `, [booking_id, clientId, rating, comment]);

    res.json({
      success: true,
      review: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка создания отзыва:', error);
    res.status(500).json({ success: false, error: 'Ошибка создания отзыва' });
  }
});

// Обновление отзыва
router.put('/reviews/:id', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { id } = req.params;
    const { rating, comment } = req.body;

    // Проверка, что отзыв принадлежит клиенту
    const reviewCheck = await query(`
      SELECT r.id, r.created_at
      FROM reviews r
      WHERE r.id = $1 AND r.user_id = $2
    `, [id, clientId]);

    if (reviewCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Отзыв не найден' });
    }

    // Проверка времени редактирования (24 часа)
    const reviewAge = Date.now() - new Date(reviewCheck.rows[0].created_at).getTime();
    const hoursDiff = reviewAge / (1000 * 60 * 60);

    if (hoursDiff > 24) {
      return res.status(400).json({ 
        success: false, 
        error: 'Отзыв можно редактировать только в течение 24 часов после публикации' 
      });
    }

    const result = await query(`
      UPDATE reviews 
      SET rating = $1, comment = $2, updated_at = NOW()
      WHERE id = $3 AND user_id = $4
      RETURNING id, rating, comment, updated_at
    `, [rating, comment, id, clientId]);

    res.json({
      success: true,
      review: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления отзыва:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления отзыва' });
  }
});

// Получение профиля клиента
router.get('/profile', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;

    const profileResult = await query(`
      SELECT 
        id,
        first_name,
        last_name,
        email,
        phone,
        role,
        status,
        created_at,
        last_login,
        CONCAT(first_name, ' ', last_name) as full_name
      FROM users 
      WHERE id = $1
    `, [clientId]);

    if (profileResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Профиль не найден' });
    }

    res.json({
      success: true,
      profile: profileResult.rows[0]
    });
  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения профиля' });
  }
});

// Обновление профиля клиента
router.put('/profile', authenticateToken, requireClient, async (req, res) => {
  try {
    const clientId = req.user.id;
    const { first_name, last_name, phone } = req.body;

    const result = await query(`
      UPDATE users 
      SET first_name = $1, last_name = $2, phone = $3, updated_at = NOW()
      WHERE id = $4
      RETURNING id, first_name, last_name, email, phone, updated_at
    `, [first_name, last_name, phone, clientId]);

    res.json({
      success: true,
      profile: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления профиля:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления профиля' });
  }
});

module.exports = router; 