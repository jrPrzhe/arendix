const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Получение избранных товаров
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const favoritesResult = await query(`
      SELECT 
        f.id as favorite_id,
        f.created_at as added_at,
        p.id as product_id,
        p.title,
        p.description,
        p.price_per_day,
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
    `, [userId, limit, offset]);

    // Общее количество избранных
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM favorites f
      JOIN products p ON f.product_id = p.id
      WHERE f.user_id = $1 AND p.status = 'active'
    `, [userId]);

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
router.post('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id } = req.body;

    console.log('🔗 Добавление в избранное:', { userId, product_id });

    if (!product_id) {
      return res.status(400).json({ success: false, error: 'product_id обязателен' });
    }

    // Проверка существования товара
    const productCheck = await query(
      'SELECT id, title FROM products WHERE id = $1 AND status = $2',
      [product_id, 'active']
    );

    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Товар не найден или недоступен' });
    }

    // Проверка, что товар уже не в избранном
    const existingFavorite = await query(
      'SELECT id FROM favorites WHERE user_id = $1 AND product_id = $2',
      [userId, product_id]
    );

    if (existingFavorite.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Product already in favorites' });
    }

    const result = await query(`
      INSERT INTO favorites (user_id, product_id)
      VALUES ($1, $2)
      RETURNING id, created_at
    `, [userId, product_id]);

    console.log('✅ Товар добавлен в избранное:', result.rows[0]);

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
router.delete('/:productId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    console.log('🗑️ Удаление из избранного:', { userId, productId });

    const result = await query(`
      DELETE FROM favorites 
      WHERE user_id = $1 AND product_id = $2
      RETURNING id
    `, [userId, productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Товар не найден в избранном' });
    }

    console.log('✅ Товар удален из избранного');

    res.json({
      success: true,
      message: 'Товар удален из избранного'
    });
  } catch (error) {
    console.error('Ошибка удаления из избранного:', error);
    res.status(500).json({ success: false, error: 'Ошибка удаления из избранного' });
  }
});

// Проверка, находится ли товар в избранном
router.get('/check/:productId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const result = await query(
      'SELECT id FROM favorites WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );

    res.json({
      success: true,
      isFavorite: result.rows.length > 0
    });
  } catch (error) {
    console.error('Ошибка проверки избранного:', error);
    res.status(500).json({ success: false, error: 'Ошибка проверки избранного' });
  }
});

module.exports = router;


