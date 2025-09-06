const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// Поиск товаров и продавцов
router.get('/', async (req, res) => {
  try {
    const { q: searchQuery, limit = 6 } = req.query;
    
    if (!searchQuery || searchQuery.trim().length < 2) {
      return res.json({
        success: true,
        products: [],
        sellers: [],
        total: 0
      });
    }

    const searchTerm = `%${searchQuery.trim()}%`;
    
    // Поиск товаров - только по названию
    const productsQuery = `
      SELECT 
        p.id,
        p.title,
        p.price_per_day,
        p.rating,
        p.pickup_city,
        p.created_at,
        c.name as category_name,
        u.first_name,
        u.last_name,
        u.store_name,
        COALESCE(
          (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1),
          (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY sort_order LIMIT 1)
        ) as main_image
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.seller_id = u.id
      WHERE p.status = 'active' 
        AND p.title ILIKE $1
      ORDER BY p.rating DESC NULLS LAST, p.created_at DESC
      LIMIT $2
    `;

    // Поиск продавцов - только по названию магазина
    const sellersQuery = `
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.store_name,
        COALESCE(u.store_name, CONCAT(u.first_name, ' ', u.last_name)) as name,
        u.rating,
        u.city,
        city.name as seller_city,
        city.region as seller_region,
        u.avatar_url,
        u.created_at,
        (SELECT COUNT(*) FROM products WHERE seller_id = u.id AND status = 'active') as products_count
      FROM users u
      LEFT JOIN seller_store_settings sss ON u.id = sss.seller_id
      LEFT JOIN cities city ON sss.city_id = city.id
      WHERE u.role = 'seller' 
        AND u.status = 'active'
        AND u.store_name ILIKE $1
      ORDER BY u.rating DESC NULLS LAST, u.created_at DESC
      LIMIT $2
    `;

    // Выполняем поиск параллельно
    const [productsResult, sellersResult] = await Promise.all([
      query(productsQuery, [searchTerm, limit]),
      query(sellersQuery, [searchTerm, limit])
    ]);

    const products = productsResult.rows;
    const sellers = sellersResult.rows;

    // Логируем результаты для отладки
    console.log(`🔍 Поиск "${searchQuery}": найдено ${products.length} товаров, ${sellers.length} продавцов`);

    res.json({
      success: true,
      products,
      sellers,
      total: products.length + sellers.length
    });

  } catch (error) {
    console.error('Ошибка поиска:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка выполнения поиска' 
    });
  }
});

module.exports = router;
