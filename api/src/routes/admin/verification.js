const express = require('express');
const { authenticateToken } = require('../../middleware/auth');
const { isAdmin } = require('../../middleware/adminAuth');
const { query } = require('../../config/database');

const router = express.Router();

// Middleware для проверки прав администратора
router.use(authenticateToken, isAdmin);

// Получить список всех продавцов с информацией о верификации
router.get('/sellers', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'u.role = \'seller\'';
    const params = [];

    // Фильтр по статусу верификации
    if (status && ['verified', 'unverified', 'pending'].includes(status)) {
      switch (status) {
        case 'verified':
          whereClause += ' AND u.store_verified = true';
          break;
        case 'unverified':
          whereClause += ' AND u.store_verified = false';
          break;
        case 'pending':
          whereClause += ' AND u.store_verified = false AND u.store_name IS NOT NULL';
          break;
      }
    }

    // Поиск по названию магазина, ФИО или email
    if (search) {
      whereClause += ' AND (u.store_name ILIKE $1 OR u.first_name ILIKE $1 OR u.last_name ILIKE $1 OR u.email ILIKE $1)';
      params.push(`%${search}%`);
    }

    // Получаем продавцов
    const sellersResult = await query(`
      SELECT 
        u.id,
        u.email,
        u.first_name,
        u.last_name,
        u.store_name,
        u.store_verified,
        u.created_at,
        u.status as user_status,
        u.identity_verified,
        (SELECT COUNT(*) FROM products WHERE seller_id = u.id AND status = 'active') as products_count,
        (SELECT COUNT(*) FROM bookings b 
         JOIN products p ON b.product_id = p.id 
         WHERE p.seller_id = u.id AND b.status = 'completed') as completed_orders,
        COALESCE(u.rating, 0) as rating,
        COALESCE(u.total_reviews, 0) as total_reviews
      FROM users u
      WHERE ${whereClause}
      ORDER BY u.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    // Получаем общее количество
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM users u
      WHERE ${whereClause}
    `, params);

    // Статистика по верификации
    const statsResult = await query(`
      SELECT 
        COUNT(*) as total_sellers,
        COUNT(CASE WHEN store_verified = true THEN 1 END) as verified_count,
        COUNT(CASE WHEN store_verified = false THEN 1 END) as unverified_count,
        COUNT(CASE WHEN store_verified = false AND store_name IS NOT NULL THEN 1 END) as pending_count
      FROM users 
      WHERE role = 'seller'
    `);

    res.json({
      success: true,
      sellers: sellersResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      },
      stats: statsResult.rows[0]
    });

  } catch (error) {
    console.error('Ошибка получения списка продавцов:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения списка продавцов' });
  }
});

// Верифицировать магазин
router.post('/verify/:sellerId', async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { verified, notes } = req.body;

    // Проверяем, что продавец существует
    const sellerCheck = await query(`
      SELECT id, store_name, store_verified 
      FROM users 
      WHERE id = $1 AND role = 'seller'
    `, [sellerId]);

    if (sellerCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    const seller = sellerCheck.rows[0];

    // Обновляем статус верификации
    await query(`
      UPDATE users 
      SET store_verified = $1, updated_at = NOW()
      WHERE id = $2
    `, [verified, sellerId]);

    // Логируем действие администратора
    await query(`
      INSERT INTO admin_actions (admin_id, action_type, target_id, details, created_at)
      VALUES ($1, $2, $3, $4, NOW())
    `, [
      req.user.id,
      verified ? 'store_verified' : 'store_unverified',
      sellerId,
      JSON.stringify({
        store_name: seller.store_name,
        previous_status: seller.store_verified,
        new_status: verified,
        notes: notes || null
      })
    ]);

    res.json({
      success: true,
      message: verified ? 'Магазин успешно верифицирован' : 'Верификация магазина отменена',
      seller: {
        id: sellerId,
        store_verified: verified
      }
    });

  } catch (error) {
    console.error('Ошибка верификации магазина:', error);
    res.status(500).json({ success: false, error: 'Ошибка верификации магазина' });
  }
});

// Массовая верификация магазинов
router.post('/bulk-verify', async (req, res) => {
  try {
    const { sellerIds, verified, notes } = req.body;

    if (!Array.isArray(sellerIds) || sellerIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Необходимо указать список ID продавцов' });
    }

    // Проверяем, что все ID принадлежат продавцам
    const sellersCheck = await query(`
      SELECT id, store_name, store_verified 
      FROM users 
      WHERE id = ANY($1) AND role = 'seller'
    `, [sellerIds]);

    if (sellersCheck.rows.length !== sellerIds.length) {
      return res.status(400).json({ success: false, error: 'Некоторые ID не принадлежат продавцам' });
    }

    // Обновляем статус верификации для всех указанных продавцов
    await query(`
      UPDATE users 
      SET store_verified = $1, updated_at = NOW()
      WHERE id = ANY($2)
    `, [verified, sellerIds]);

    // Логируем массовое действие
    await query(`
      INSERT INTO admin_actions (admin_id, action_type, target_id, details, created_at)
      VALUES ($1, $2, $3, $4, NOW())
    `, [
      req.user.id,
      verified ? 'bulk_store_verified' : 'bulk_store_unverified',
      null,
      JSON.stringify({
        seller_ids: sellerIds,
        verified: verified,
        notes: notes || null,
        affected_count: sellerIds.length
      })
    ]);

    res.json({
      success: true,
      message: `Статус верификации обновлен для ${sellerIds.length} магазинов`,
      affected_count: sellerIds.length
    });

  } catch (error) {
    console.error('Ошибка массовой верификации:', error);
    res.status(500).json({ success: false, error: 'Ошибка массовой верификации' });
  }
});

// Получить настройки верификации
router.get('/settings', async (req, res) => {
  try {
    // Получаем настройки верификации из таблицы settings
    const settingsResult = await query(`
      SELECT 
        key, 
        value, 
        description 
      FROM settings 
      WHERE key LIKE 'verification_%'
      ORDER BY key
    `);

    const settings = {};
    settingsResult.rows.forEach(row => {
      settings[row.key] = {
        value: row.value,
        description: row.description
      };
    });

    res.json({
      success: true,
      settings: {
        verification_enabled: settings.verification_enabled?.value === 'true',
        auto_verification: settings.auto_verification?.value === 'true',
        verification_required: settings.verification_required?.value === 'true',
        verification_notification_days: parseInt(settings.verification_notification_days?.value) || 3
      }
    });

  } catch (error) {
    console.error('Ошибка получения настроек верификации:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения настроек' });
  }
});

// Обновить настройки верификации
router.put('/settings', async (req, res) => {
  try {
    const { 
      verification_enabled, 
      auto_verification, 
      verification_required,
      verification_notification_days 
    } = req.body;

    // Обновляем настройки
    const updates = [
      { key: 'verification_enabled', value: verification_enabled.toString() },
      { key: 'auto_verification', value: auto_verification.toString() },
      { key: 'verification_required', value: verification_required.toString() },
      { key: 'verification_notification_days', value: verification_notification_days.toString() }
    ];

    for (const setting of updates) {
      await query(`
        INSERT INTO settings (key, value, description, updated_at)
        VALUES ($1, $2, $3, NOW())
        ON CONFLICT (key) 
        DO UPDATE SET 
          value = EXCLUDED.value,
          updated_at = NOW()
      `, [
        setting.key,
        setting.value,
        `Настройка верификации: ${setting.key}`
      ]);
    }

    // Логируем изменение настроек
    await query(`
      INSERT INTO admin_actions (admin_id, action_type, target_id, details, created_at)
      VALUES ($1, $2, $3, $4, NOW())
    `, [
      req.user.id,
      'verification_settings_updated',
      null,
      JSON.stringify({
        verification_enabled,
        auto_verification,
        verification_required,
        verification_notification_days
      })
    ]);

    res.json({
      success: true,
      message: 'Настройки верификации обновлены',
      settings: {
        verification_enabled,
        auto_verification,
        verification_required,
        verification_notification_days
      }
    });

  } catch (error) {
    console.error('Ошибка обновления настроек верификации:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления настроек' });
  }
});

// Получить статистику верификации
router.get('/stats', async (req, res) => {
  try {
    const { period = 'month' } = req.query;

    let dateFilter = '';
    switch (period) {
      case 'week':
        dateFilter = 'AND created_at >= NOW() - INTERVAL \'7 days\'';
        break;
      case 'month':
        dateFilter = 'AND created_at >= NOW() - INTERVAL \'1 month\'';
        break;
      case 'year':
        dateFilter = 'AND created_at >= NOW() - INTERVAL \'1 year\'';
        break;
    }

    // Статистика по верификации
    const verificationStats = await query(`
      SELECT 
        COUNT(*) as total_verifications,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved,
        COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending
      FROM seller_verifications
      WHERE 1=1 ${dateFilter}
    `);

    // Статистика по продавцам
    const sellerStats = await query(`
      SELECT 
        COUNT(DISTINCT seller_id) as total_sellers,
        COUNT(DISTINCT CASE WHEN v.status = 'approved' THEN v.seller_id END) as verified_sellers,
        COUNT(DISTINCT CASE WHEN v.status = 'pending' THEN v.seller_id END) as pending_sellers
      FROM seller_verifications v
      WHERE 1=1 ${dateFilter}
    `);

    res.json({
      success: true,
      stats: {
        verifications: verificationStats[0],
        sellers: sellerStats[0],
        period
      }
    });

  } catch (error) {
    console.error('Ошибка получения статистики верификации:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения статистики' });
  }
});

module.exports = router;