const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '../../uploads/promotions');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024, files: 1 } });

const requireSeller = requireRole(['seller']);

function calcItemsSum(items) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  return items.reduce((sum, it) => sum + (parseFloat(it.price_per_day) || 0), 0);
}

// ===== SELLER: list promotions
router.get('/seller', authenticateToken, requireSeller, async (req, res) => {
  try {
    const rows = await query(`
      SELECT p.*, (SELECT COUNT(*) FROM promotion_items pi WHERE pi.promotion_id = p.id) as items_count
      FROM promotions p WHERE p.seller_id = $1 ORDER BY p.created_at DESC
    `, [req.user.id]);
    res.json({ success: true, promotions: rows.rows });
  } catch (e) {
    console.error('Ошибка получения акций продавца:', e);
    res.status(500).json({ success: false, error: 'Ошибка получения акций' });
  }
});

// ===== SELLER: create promotion
router.post('/seller', authenticateToken, requireSeller, upload.single('cover'), async (req, res) => {
  try {
    const { title, description = '', price, product_ids = '[]', starts_at, ends_at } = req.body;
    if (!title || !price) return res.status(400).json({ success: false, error: 'Название и цена обязательны' });
    let items = [];
    try { items = JSON.parse(product_ids); } catch {}
    if (!Array.isArray(items) || items.length < 2) return res.status(400).json({ success: false, error: 'Выберите минимум 2 товара' });

    // Проверяем принадлежность товаров продавцу и их активность
    const check = await query(`SELECT id, price_per_day, status FROM products WHERE seller_id = $1 AND id = ANY($2)`, [req.user.id, items]);
    if (check.rows.length !== items.length) return res.status(400).json({ success: false, error: 'Некоторые товары не принадлежат вам' });
    const sum = check.rows.reduce((s, r) => s + (parseFloat(r.price_per_day) || 0), 0);
    if (parseFloat(price) > sum) return res.status(400).json({ success: false, error: 'Цена акции не может быть больше суммы цен товаров' });

    // Сохраняем обложку
    let coverUrl = null;
    if (req.file) coverUrl = `uploads/promotions/${req.file.filename}`;

    const insert = await query(`
      INSERT INTO promotions (seller_id, title, description, cover_image_url, price, status, starts_at, ends_at, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,'draft',$6,$7,NOW(),NOW())
      RETURNING *
    `, [req.user.id, title, description, coverUrl, price, starts_at || null, ends_at || null]);
    const promo = insert.rows[0];

    // Вставляем элементы
    for (let i = 0; i < items.length; i++) {
      await query(`INSERT INTO promotion_items (promotion_id, product_id, sort_order) VALUES ($1,$2,$3)`, [promo.id, items[i], i]);
    }

    res.status(201).json({ success: true, promotion: { ...promo, items_count: items.length } });
  } catch (e) {
    console.error('Ошибка создания акции:', e);
    res.status(500).json({ success: false, error: 'Ошибка создания акции' });
  }
});

// ===== SELLER: update basic fields (no cover change here)
router.put('/seller/:id', authenticateToken, requireSeller, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, product_ids = '[]', starts_at, ends_at, status } = req.body;

    const own = await query('SELECT id, seller_id, status FROM promotions WHERE id = $1 AND seller_id = $2', [id, req.user.id]);
    if (own.rows.length === 0) return res.status(404).json({ success: false, error: 'Акция не найдена' });

    let items = [];
    try { items = JSON.parse(product_ids); } catch {}
    if (items.length > 0) {
      const check = await query(`SELECT id, price_per_day FROM products WHERE seller_id = $1 AND id = ANY($2)`, [req.user.id, items]);
      if (check.rows.length !== items.length) return res.status(400).json({ success: false, error: 'Некоторые товары не принадлежат вам' });
      const sum = check.rows.reduce((s, r) => s + (parseFloat(r.price_per_day) || 0), 0);
      if (price && parseFloat(price) > sum) return res.status(400).json({ success: false, error: 'Цена акции не может быть больше суммы цен товаров' });
    }

    const upd = await query(`
      UPDATE promotions SET 
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        price = COALESCE($3, price),
        starts_at = COALESCE($4, starts_at),
        ends_at = COALESCE($5, ends_at),
        status = COALESCE($6, status),
        updated_at = NOW()
      WHERE id = $7 AND seller_id = $8
      RETURNING *
    `, [title, description, price, starts_at || null, ends_at || null, status || null, id, req.user.id]);

    if (items.length > 0) {
      await query('DELETE FROM promotion_items WHERE promotion_id = $1', [id]);
      for (let i = 0; i < items.length; i++) {
        await query('INSERT INTO promotion_items (promotion_id, product_id, sort_order) VALUES ($1,$2,$3)', [id, items[i], i]);
      }
    }

    res.json({ success: true, promotion: upd.rows[0] });
  } catch (e) {
    console.error('Ошибка обновления акции:', e);
    res.status(500).json({ success: false, error: 'Ошибка обновления акции' });
  }
});

// ===== SELLER: upload/change cover
router.put('/seller/:id/cover', authenticateToken, requireSeller, upload.single('cover'), async (req, res) => {
  try {
    const { id } = req.params;
    const own = await query('SELECT id, cover_image_url FROM promotions WHERE id = $1 AND seller_id = $2', [id, req.user.id]);
    if (own.rows.length === 0) return res.status(404).json({ success: false, error: 'Акция не найдена' });
    const coverUrl = req.file ? `uploads/promotions/${req.file.filename}` : null;
    const upd = await query('UPDATE promotions SET cover_image_url = $1, updated_at = NOW() WHERE id = $2 RETURNING *', [coverUrl, id]);
    res.json({ success: true, promotion: upd.rows[0] });
  } catch (e) {
    console.error('Ошибка обновления обложки акции:', e);
    res.status(500).json({ success: false, error: 'Ошибка обновления обложки' });
  }
});

// ===== PUBLIC: list by seller
router.get('/seller/:sellerId/list', async (req, res) => {
  try {
    const { sellerId } = req.params;
    const rows = await query(`
      SELECT id, title, price, cover_image_url, status, starts_at, ends_at
      FROM promotions WHERE seller_id = $1 AND status = 'published'
      AND (ends_at IS NULL OR ends_at > NOW())
      ORDER BY created_at DESC
    `, [sellerId]);
    res.json({ success: true, promotions: rows.rows });
  } catch (e) {
    console.error('Ошибка получения публичных акций продавца:', e);
    res.status(500).json({ success: false, error: 'Ошибка получения акций' });
  }
});

// ===== PUBLIC: promotion details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const promo = await query('SELECT * FROM promotions WHERE id = $1', [id]);
    if (promo.rows.length === 0) return res.status(404).json({ success: false, error: 'Акция не найдена' });
    const items = await query(`
      SELECT pi.product_id, p.title, p.price_per_day,
             (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as primary_image
      FROM promotion_items pi
      JOIN products p ON p.id = pi.product_id
      WHERE pi.promotion_id = $1
      ORDER BY pi.sort_order
    `, [id]);
    // Формируем ответ с правильной структурой для фронтенда
    const promotion = promo.rows[0];
    const formattedItems = items.rows.map(item => ({
      id: item.product_id,
      product: {
        id: item.product_id,
        title: item.title,
        price_per_day: item.price_per_day,
        primary_image: item.primary_image
      }
    }));
    
    res.json({ 
      success: true, 
      promotion: { ...promotion, items: formattedItems }
    });
  } catch (e) {
    console.error('Ошибка получения акции:', e);
    res.status(500).json({ success: false, error: 'Ошибка получения акции' });
  }
});

module.exports = router;
// ===== BOOKING: check availability and create booking for promotion
router.post('/:id/book', authenticateToken, async (req, res) => {
  try {
    console.log('🔍 Начало проверки доступности акции...');
    const { id } = req.params;
    const { start_date, end_date, quantity = 1, notes = '', delivery_type = 'pickup' } = req.body;
    
    console.log('📋 Параметры запроса:', { id, start_date, end_date, quantity, notes, delivery_type });
    
    if (!start_date || !end_date) {
      return res.status(400).json({ success: false, error: 'Необходимо указать даты бронирования' });
    }

    // Получаем информацию об акции
    const promoQuery = await query('SELECT * FROM promotions WHERE id = $1 AND status = \'published\'', [id]);
    if (promoQuery.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Акция не найдена или не активна' });
    }
    
    const promotion = promoQuery.rows[0];

    // Получаем товары акции
    const items = await query(`
      SELECT p.id as product_id, p.title, p.seller_id, p.price_per_day, p.quantity, p.available_quantity
      FROM promotion_items pi
      JOIN products p ON p.id = pi.product_id
      WHERE pi.promotion_id = $1
      ORDER BY pi.sort_order
    `, [id]);

    if (items.rows.length < 2) {
      return res.status(400).json({ success: false, error: 'Акция недействительна: недостаточно товаров' });
    }

    // Проверяем доступность каждого товара на период
    const unavailable = [];
    const availableItems = [];
    
    for (const row of items.rows) {
      // Проверяем, достаточно ли доступного количества
      if (row.available_quantity < quantity) {
        unavailable.push({ 
          product_id: row.product_id, 
          title: row.title,
          available: row.available_quantity,
          requested: quantity
        });
      } else {
        availableItems.push({
          ...row,
          available_quantity: row.available_quantity
        });
      }
    }

    if (unavailable.length > 0) {
      return res.status(409).json({ 
        success: false, 
        error: 'Некоторые товары недоступны в нужном количестве на выбранные даты', 
        unavailable,
        available: availableItems
      });
    }

    // Если это только проверка доступности (без создания бронирования)
    if (req.query.check_only === 'true') {
      return res.json({ 
        success: true, 
        available: true,
        availability: {
          isAvailable: true,
          requestedQuantity: quantity,
          availableQuantity: Math.min(...availableItems.map(item => item.available_quantity))
        },
        details: {
          totalQuantity: Math.min(...availableItems.map(item => item.quantity)),
          bookedQuantity: 0,
          conflictingPeriods: null,
          nextAvailableDate: null
        },
        product: {
          id: promotion.id,
          title: promotion.title,
          totalQuantity: Math.min(...availableItems.map(item => item.quantity))
        }
      });
    }

    // Создаем бронирование для каждого товара в акции
    const bookingIds = [];
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const daysDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    
    for (const item of availableItems) {
      const totalPrice = parseFloat(item.price_per_day) * daysDiff * quantity;
      
      const bookingResult = await query(`
        INSERT INTO bookings (
          client_id, product_id, seller_id, start_date, end_date, 
          quantity, total_price, status, notes, delivery_type, 
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'draft', $8, $9, NOW(), NOW())
        RETURNING id
      `, [
        req.user.id, 
        item.product_id, 
        item.seller_id, 
        start_date, 
        end_date, 
        quantity, 
        totalPrice, 
        notes, 
        delivery_type
      ]);
      
      bookingIds.push(bookingResult.rows[0].id);
    }

    // Возвращаем успешный результат с информацией о созданных бронированиях
    return res.json({ 
      success: true, 
      message: 'Акция успешно забронирована',
      bookingIds,
      promotion: {
        id: promotion.id,
        title: promotion.title,
        price: promotion.price
      },
      rental: {
        startDate: start_date,
        endDate: end_date,
        quantity,
        days: daysDiff,
        totalPrice: promotion.price
      }
    });

  } catch (e) {
    console.error('Ошибка бронирования акции:', e);
    res.status(500).json({ success: false, error: 'Ошибка при проверке/бронировании акции' });
  }
});


