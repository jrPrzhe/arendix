const express = require('express');
const router = express.Router();
const { query } = require('../../config/database');

// Получение списка продавцов (для главной страницы)
router.get('/', async (req, res) => {
  try {
    const { sort = 'recommended', page = 1, limit = 12, category = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let orderBy = 'u.rating DESC, u.created_at DESC'; // По умолчанию по рейтингу
    if (sort === 'newest') {
      orderBy = 'u.created_at DESC';
    } else if (sort === 'rating') {
      orderBy = 'u.rating DESC';
    } else if (sort === 'products') {
      orderBy = 'products_count DESC';
    }

    let whereClause = 'u.role = \'seller\' AND u.status = \'active\'';
    const params = [];

    if (category) {
      whereClause += ' AND EXISTS (SELECT 1 FROM products p WHERE p.seller_id = u.id AND p.category_id = $1 AND p.status = \'active\')';
      params.push(category);
      
      // Добавляем логирование для отладки
      console.log(`Фильтрация по категории: ${category}`);
    }

    const sellersResult = await query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        CONCAT(u.first_name, ' ', u.last_name) as name,
        u.bio as description,
        u.rating,
        u.total_reviews as reviews_count,
        u.created_at,
        u.city,
        u.address,
        u.phone,
        u.email,
        u.avatar_url,
        u.status as is_active,
        u.identity_verified as verified,
        (SELECT COUNT(*) FROM products WHERE seller_id = u.id AND status = 'active') as products_count,
        (SELECT COUNT(*) FROM bookings b 
         JOIN products p ON b.product_id = p.id 
         WHERE p.seller_id = u.id AND b.status = 'completed') as completed_orders,
        (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.reviewed_id = u.id) as avg_rating,
        CASE 
          WHEN sb.banner_image_url IS NOT NULL THEN CONCAT('/', sb.banner_image_url)
          ELSE NULL 
        END as primary_image
      FROM users u
      LEFT JOIN seller_banners sb ON u.id = sb.seller_id AND sb.is_active = true
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM users u
      WHERE ${whereClause}
    `, params);

    // Логируем результаты для отладки
    console.log(`Найдено продавцов: ${sellersResult.rows.length}, всего: ${countResult.rows[0].total}`);
    if (category) {
      console.log(`Фильтрация по категории ${category}: ${sellersResult.rows.length} продавцов`);
    }
    
    res.json({
      success: true,
      sellers: sellersResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения списка продавцов:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения списка продавцов' });
  }
});

module.exports = router;
