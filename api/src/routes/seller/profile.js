const express = require('express');
const router = express.Router();
const { query } = require('../../config/database');

// Получение информации о конкретном продавце
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sellerResult = await query(`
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
        END as banner_image_url
      FROM users u
      LEFT JOIN seller_banners sb ON u.id = sb.seller_id AND sb.is_active = true
      WHERE u.id = $1 AND u.role = 'seller' AND u.status = 'active'
    `, [id]);

    if (sellerResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    res.json({
      success: true,
      seller: sellerResult.rows[0]
    });
  } catch (error) {
    console.error('Ошибка получения информации о продавце:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения информации о продавце' });
  }
});

// Получение отзывов о продавце
router.get('/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    
    const reviewsResult = await query(`
      SELECT 
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        r.updated_at,
        u.id as user_id,
        CONCAT(u.first_name, ' ', u.last_name) as user_name,
        u.avatar_url as user_avatar
      FROM reviews r
      LEFT JOIN users u ON r.reviewer_id = u.id
      WHERE r.reviewed_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `, [id, limit, offset]);

    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM reviews
      WHERE reviewed_id = $1
    `, [id]);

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
    console.error('Ошибка получения отзывов о продавце:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения отзывов' });
  }
});

// Получение товаров конкретного продавца
router.get('/:id/products', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 12, status = 'active', category = '', search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let whereClause = 'p.seller_id = $1';
    const params = [id];

    if (status) {
      whereClause += ' AND p.status = $2';
      params.push(status);
    }

    if (category) {
      whereClause += ` AND p.category_id = $${params.length + 1}`;
      params.push(category);
    }

    if (search) {
      whereClause += ` AND (p.title ILIKE $${params.length + 1} OR p.description ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }

    const productsResult = await query(`
      SELECT 
        p.id,
        p.title,
        p.description,
        p.price_per_day,
        p.status,
        p.created_at,
        p.updated_at,
        p.category_id,
        c.name as category_name,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count,
        (SELECT COUNT(*) FROM reviews WHERE product_id = p.id) as reviews_count,
        (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE product_id = p.id) as avg_rating,
        (SELECT COUNT(*) FROM product_views WHERE product_id = p.id) as views_count,
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.created_at ASC LIMIT 1) as primary_image
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM products p
      WHERE ${whereClause}
    `, params);

    res.json({
      success: true,
      products: productsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения товаров продавца:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения товаров' });
  }
});

module.exports = router;
