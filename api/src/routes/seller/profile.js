const express = require('express');
const router = express.Router();
const { query } = require('../../config/database');
const { authenticateToken } = require('../../middleware/auth');

// Получение профиля текущего аутентифицированного продавца
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const sellerId = req.user.id;
    
    // Проверяем, что пользователь является продавцом
    if (req.user.role !== 'seller') {
      return res.status(403).json({ 
        success: false, 
        error: 'Доступ запрещен. Требуется роль продавца.' 
      });
    }
    
    const sellerResult = await query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.store_name,
        COALESCE(u.store_name, CONCAT(u.first_name, ' ', u.last_name)) as name,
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
        u.store_verified as store_verified,
        u.company_inn,
        u.company_name,
        u.company_address,
        u.company_phone,
        u.company_email,
        u.company_website,
        u.company_description,
        u.company_registration_date,
        u.company_legal_form,
        u.company_ogrn,
        u.company_kpp,
        u.company_bank_name,
        u.company_bank_account,
        u.company_bank_bik,
        u.company_bank_correspondent_account,
        (SELECT COUNT(*) FROM products WHERE seller_id = u.id AND status = 'active') as products_count,
        (SELECT COUNT(*) FROM bookings b 
         JOIN products p ON b.product_id = p.id 
         WHERE p.seller_id = u.id AND b.status = 'completed') as completed_orders,
        (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.reviewed_id = u.id) as avg_rating,
        CASE 
          WHEN sb.banner_image_url IS NOT NULL THEN sb.banner_image_url
          ELSE NULL 
        END as banner_image_url
      FROM users u
      LEFT JOIN seller_banners sb ON u.id = sb.seller_id AND sb.is_active = true
      WHERE u.id = $1 AND u.role = 'seller'
    `, [sellerId]);

    if (sellerResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    res.json({
      success: true,
      profile: sellerResult.rows[0]
    });
  } catch (error) {
    console.error('Ошибка получения профиля продавца:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения профиля продавца' });
  }
});

// Обновление профиля текущего аутентифицированного продавца
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const sellerId = req.user.id;
    
    // Проверяем, что пользователь является продавцом
    if (req.user.role !== 'seller') {
      return res.status(403).json({ 
        success: false, 
        error: 'Доступ запрещен. Требуется роль продавца.' 
      });
    }
    
    const {
      first_name,
      last_name,
      store_name,
      bio,
      city,
      address,
      phone,
      company_inn,
      company_name,
      company_address,
      company_phone,
      company_email,
      company_website,
      company_description,
      company_registration_date,
      company_legal_form,
      company_ogrn,
      company_kpp,
      company_bank_name,
      company_bank_account,
      company_bank_bik,
      company_bank_correspondent_account
    } = req.body;
    
    // Обновляем профиль продавца
    const updateResult = await query(`
      UPDATE users 
      SET 
        first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        store_name = COALESCE($3, store_name),
        bio = COALESCE($4, bio),
        city = COALESCE($5, city),
        address = COALESCE($6, address),
        phone = COALESCE($7, phone),
        company_inn = COALESCE($8, company_inn),
        company_name = COALESCE($9, company_name),
        company_address = COALESCE($10, company_address),
        company_phone = COALESCE($11, company_phone),
        company_email = COALESCE($12, company_email),
        company_website = COALESCE($13, company_website),
        company_description = COALESCE($14, company_description),
        company_registration_date = COALESCE($15, company_registration_date),
        company_legal_form = COALESCE($16, company_legal_form),
        company_ogrn = COALESCE($17, company_ogrn),
        company_kpp = COALESCE($18, company_kpp),
        company_bank_name = COALESCE($19, company_bank_name),
        company_bank_account = COALESCE($20, company_bank_account),
        company_bank_bik = COALESCE($21, company_bank_bik),
        company_bank_correspondent_account = COALESCE($22, company_bank_correspondent_account),
        updated_at = NOW()
      WHERE id = $23 AND role = 'seller'
      RETURNING id, first_name, last_name, store_name, bio, city, address, phone,
                company_inn, company_name, company_address, company_phone, company_email,
                company_website, company_description, company_registration_date,
                company_legal_form, company_ogrn, company_kpp, company_bank_name,
                company_bank_account, company_bank_bik, company_bank_correspondent_account
    `, [
      first_name, last_name, store_name, bio, city, address, phone,
      company_inn, company_name, company_address, company_phone, company_email,
      company_website, company_description, company_registration_date,
      company_legal_form, company_ogrn, company_kpp, company_bank_name,
      company_bank_account, company_bank_bik, company_bank_correspondent_account,
      sellerId
    ]);

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    res.json({
      success: true,
      message: 'Профиль успешно обновлен',
      profile: updateResult.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления профиля продавца:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления профиля продавца' });
  }
});

// Получение информации о конкретном продавце
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sellerResult = await query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.store_name,
        COALESCE(u.store_name, CONCAT(u.first_name, ' ', u.last_name)) as name,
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
        u.store_verified as store_verified,
        (SELECT COUNT(*) FROM products WHERE seller_id = u.id AND status = 'active') as products_count,
        (SELECT COUNT(*) FROM bookings b 
         JOIN products p ON b.product_id = p.id 
         WHERE p.seller_id = u.id AND b.status = 'completed') as completed_orders,
        (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.reviewed_id = u.id) as avg_rating,
        CASE 
          WHEN sb.banner_image_url IS NOT NULL THEN sb.banner_image_url
          ELSE NULL 
        END as banner_image_url
      FROM users u
      LEFT JOIN seller_banners sb ON u.id = sb.seller_id AND sb.is_active = true
      WHERE u.id = $1 AND u.role = 'seller' AND u.status = 'active'
    `, [id]);

    if (sellerResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    const seller = sellerResult.rows[0];
    console.log('📋 Данные продавца из БД:', {
      id: seller.id,
      name: seller.name,
      products_count: seller.products_count,
      completed_orders: seller.completed_orders,
      reviews_count: seller.reviews_count,
      rating: seller.rating,
      avg_rating: seller.avg_rating
    });

    res.json({
      success: true,
      seller: seller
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
