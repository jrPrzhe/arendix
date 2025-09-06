const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
// ===== Акции (promotions) — базовый раздел админки =====
router.get('/promotions', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const rows = await query(`
      SELECT p.*, u.store_name, u.email,
        (SELECT COUNT(*) FROM promotion_items pi WHERE pi.promotion_id = p.id) as items_count
      FROM promotions p
      JOIN users u ON u.id = p.seller_id
      ORDER BY p.created_at DESC
    `);
    res.json({ success: true, promotions: rows.rows });
  } catch (e) {
    console.error('Ошибка получения списка акций (админ):', e);
    res.status(500).json({ success: false, error: 'Ошибка получения акций' });
  }
});

router.patch('/promotions/:id/status', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, featured } = req.body;
    const upd = await query(`
      UPDATE promotions 
      SET status = COALESCE($1, status), featured = COALESCE($2, featured), updated_at = NOW()
      WHERE id = $3
      RETURNING *
    `, [status || null, typeof featured === 'boolean' ? featured : null, id]);
    if (upd.rows.length === 0) return res.status(404).json({ success: false, error: 'Акция не найдена' });
    res.json({ success: true, promotion: upd.rows[0] });
  } catch (e) {
    console.error('Ошибка обновления статуса акции (админ):', e);
    res.status(500).json({ success: false, error: 'Ошибка обновления акции' });
  }
});

// Получение статистики дашборда
router.get('/stats', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    console.log('📊 Запрос статистики администратора...');
    
    // Проверяем существование таблиц перед выполнением запросов
    const tablesCheck = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'products', 'bookings', 'categories', 'reviews')
    `);
    
    const existingTables = tablesCheck.rows.map(row => row.table_name);
    console.log('📋 Существующие таблицы:', existingTables);
    
    // Инициализируем статистику
    let stats = {
      total_clients: 0,
      total_sellers: 0,
      total_admins: 0,
      total_products: 0,
      pending_products: 0,
      total_bookings: 0,
      total_categories: 0,
      total_reviews: 0,
      total_revenue: 0
    };
    
    // Статистика пользователей
    if (existingTables.includes('users')) {
      try {
        const usersStats = await query(`
          SELECT 
            COUNT(CASE WHEN role = 'client' THEN 1 END) as total_clients,
            COUNT(CASE WHEN role = 'seller' THEN 1 END) as total_sellers,
            COUNT(CASE WHEN role = 'admin' THEN 1 END) as total_admins
          FROM users
        `);
        
        if (usersStats.rows[0]) {
          stats.total_clients = parseInt(usersStats.rows[0].total_clients) || 0;
          stats.total_sellers = parseInt(usersStats.rows[0].total_sellers) || 0;
          stats.total_admins = parseInt(usersStats.rows[0].total_admins) || 0;
        }
        console.log('✅ Статистика пользователей получена');
      } catch (error) {
        console.log('⚠️ Ошибка получения статистики пользователей:', error.message);
      }
    }
    
    // Статистика товаров
    if (existingTables.includes('products')) {
      try {
        const productsStats = await query(`
          SELECT 
            COUNT(*) as total_products,
            COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_products,
            COUNT(CASE WHEN status = 'active' THEN 1 END) as active_products,
            COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_products,
            COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_products
          FROM products
        `);
        
        if (productsStats.rows[0]) {
          stats.total_products = parseInt(productsStats.rows[0].total_products) || 0;
          stats.pending_products = parseInt(productsStats.rows[0].pending_products) || 0;
          stats.active_products = parseInt(productsStats.rows[0].active_products) || 0;
          stats.inactive_products = parseInt(productsStats.rows[0].inactive_products) || 0;
          stats.rejected_products = parseInt(productsStats.rows[0].rejected_products) || 0;
        }
        console.log('✅ Статистика товаров получена:', {
          total: stats.total_products,
          pending: stats.pending_products,
          active: stats.active_products
        });
      } catch (error) {
        console.log('⚠️ Ошибка получения статистики товаров:', error.message);
        // Устанавливаем значения по умолчанию
        stats.total_products = 0;
        stats.pending_products = 0;
        stats.active_products = 0;
        stats.inactive_products = 0;
        stats.rejected_products = 0;
      }
    } else {
      console.log('⚠️ Таблица products не существует, устанавливаем значения по умолчанию');
      stats.total_products = 0;
      stats.pending_products = 0;
      stats.active_products = 0;
      stats.inactive_products = 0;
      stats.rejected_products = 0;
    }
    
    // Статистика бронирований
    if (existingTables.includes('bookings')) {
      try {
        const bookingsStats = await query(`
          SELECT 
            COUNT(*) as total_bookings,
            COALESCE(SUM(total_amount), 0) as total_revenue
          FROM bookings
          WHERE status = 'completed'
        `);
        
        if (bookingsStats.rows[0]) {
          stats.total_bookings = parseInt(bookingsStats.rows[0].total_bookings) || 0;
          stats.total_revenue = parseFloat(bookingsStats.rows[0].total_revenue) || 0;
        }
        console.log('✅ Статистика бронирований получена');
      } catch (error) {
        console.log('⚠️ Ошибка получения статистики бронирований:', error.message);
      }
    }
    
    // Статистика категорий
    if (existingTables.includes('categories')) {
      try {
        const categoriesStats = await query('SELECT COUNT(*) as total_categories FROM categories');
        if (categoriesStats.rows[0]) {
          stats.total_categories = parseInt(categoriesStats.rows[0].total_categories) || 0;
        }
        console.log('✅ Статистика категорий получена');
      } catch (error) {
        console.log('⚠️ Ошибка получения статистики категорий:', error.message);
      }
    }
    
    // Статистика отзывов
    if (existingTables.includes('reviews')) {
      try {
        const reviewsStats = await query('SELECT COUNT(*) as total_reviews FROM reviews');
        if (reviewsStats.rows[0]) {
          stats.total_reviews = parseInt(reviewsStats.rows[0].total_reviews) || 0;
        }
        console.log('✅ Статистика отзывов получена');
      } catch (error) {
        console.log('⚠️ Ошибка получения статистики отзывов:', error.message);
      }
    }
    
    // Добавляем общее количество пользователей
    stats.total_users = stats.total_clients + stats.total_sellers + stats.total_admins;
    
    // Активность за последнюю неделю (если таблица users существует)
    let weeklyActivity = [];
    if (existingTables.includes('users')) {
      try {
        const weeklyResult = await query(`
          SELECT 
            DATE(created_at) as date,
            COUNT(*) as new_users,
            COUNT(CASE WHEN role = 'client' THEN 1 END) as new_clients,
            COUNT(CASE WHEN role = 'seller' THEN 1 END) as new_sellers
          FROM users 
          WHERE created_at >= NOW() - INTERVAL '7 days'
          GROUP BY DATE(created_at)
          ORDER BY date DESC
        `);
        weeklyActivity = weeklyResult.rows;
        console.log('✅ Активность за неделю получена');
      } catch (error) {
        console.log('⚠️ Ошибка получения активности за неделю:', error.message);
      }
    }
    
    // Новые пользователи за последние 7 дней
    let newUsers = [];
    if (existingTables.includes('users')) {
      try {
        const newUsersResult = await query(`
          SELECT 
            id,
            first_name,
            last_name,
            email,
            role,
            created_at
          FROM users 
          WHERE created_at >= NOW() - INTERVAL '7 days'
          ORDER BY created_at DESC
          LIMIT 10
        `);
        newUsers = newUsersResult.rows;
        console.log('✅ Новые пользователи получены');
      } catch (error) {
        console.log('⚠️ Ошибка получения новых пользователей:', error.message);
      }
    }
    
    console.log('📊 Финальная статистика:', stats);
    
    res.json({
      success: true,
      stats: stats,
      weeklyActivity: weeklyActivity,
      newUsers: newUsers
    });
    
  } catch (error) {
    console.error('❌ Ошибка получения статистики:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения статистики' });
  }
});

// Получение списка пользователей
router.get('/users', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', role = '', status = '' } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = '';
    const params = [];

    if (search) {
      whereClause += ' AND (u.first_name ILIKE $1 OR u.last_name ILIKE $1 OR u.email ILIKE $1)';
      params.push(`%${search}%`);
    }

    if (role) {
      whereClause += ` AND u.role = $${params.length + 1}`;
      params.push(role);
    }

    if (status) {
      whereClause += ` AND u.status = $${params.length + 1}`;
      params.push(status);
    }

    const usersResult = await query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.role,
        u.status,
        u.created_at as registration_date,
        u.last_login_at,
        CONCAT(u.first_name, ' ', u.last_name) as full_name,
        (SELECT COUNT(*) FROM products WHERE seller_id = u.id) as products_count,
        (SELECT COUNT(*) FROM bookings WHERE client_id = u.id) as bookings_count
      FROM users u
      WHERE 1=1 ${whereClause}
      ORDER BY u.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    // Общее количество пользователей
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM users u
      WHERE 1=1 ${whereClause}
    `, params);

    res.json({
      success: true,
      users: usersResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения пользователей' });
  }
});

// Создание пользователя
router.post('/users', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { first_name, last_name, email, password, role, phone } = req.body;

    // Проверка существования пользователя
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Пользователь с таким email уже существует' });
    }

    // Создание пользователя
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await query(`
      INSERT INTO users (first_name, last_name, email, password_hash, role, phone, status, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, 'active', true)
      RETURNING id, first_name, last_name, email, role, status, created_at
    `, [first_name, last_name, email, hashedPassword, role, phone]);

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'create_user', 'user', $2, $3, $4)
    `, [req.user.id, result.rows[0].id, `Создание пользователя: ${email}`, JSON.stringify({ email, role })]);

    res.json({
      success: true,
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка создания пользователя:', error);
    res.status(500).json({ success: false, error: 'Ошибка создания пользователя' });
  }
});

// Обновление пользователя
router.put('/users/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, role, status, phone } = req.body;

    const result = await query(`
      UPDATE users 
      SET first_name = $1, last_name = $2, email = $3, role = $4, status = $5, phone = $6, updated_at = NOW()
      WHERE id = $7
      RETURNING id, first_name, last_name, email, role, status, phone, updated_at
    `, [first_name, last_name, email, role, status, phone, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Пользователь не найден' });
    }

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'update_user', 'user', $2, $3, $4)
    `, [req.user.id, id, `Обновление пользователя: ${email}`, JSON.stringify({ email, role, status })]);

    res.json({
      success: true,
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления пользователя' });
  }
});

// Блокировка/разблокировка пользователя
  router.patch('/users/:id/status', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    const result = await query(`
      UPDATE users 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, first_name, last_name, email, role, status
    `, [status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Пользователь не найден' });
    }

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'change_user_status', 'user', $2, $3, $4)
    `, [req.user.id, id, `Изменение статуса пользователя: ${status}`, JSON.stringify({ status, reason })]);

    res.json({
      success: true,
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка изменения статуса пользователя:', error);
    res.status(500).json({ success: false, error: 'Ошибка изменения статуса пользователя' });
  }
});

// Удаление пользователя
router.delete('/users/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Проверяем, что пользователь существует
    const userCheck = await query('SELECT id, first_name, last_name, email, role FROM users WHERE id = $1', [id]);
    if (userCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Пользователь не найден' });
    }

    const user = userCheck.rows[0];

    // Проверяем, что это не последний администратор
    if (user.role === 'admin') {
      const adminCount = await query('SELECT COUNT(*) as count FROM users WHERE role = $1', ['admin']);
      if (parseInt(adminCount.rows[0].count) <= 1) {
        return res.status(400).json({ success: false, error: 'Нельзя удалить последнего администратора' });
      }
    }

    // Проверяем, что у пользователя нет активных товаров
    const productsCount = await query('SELECT COUNT(*) as count FROM products WHERE seller_id = $1', [id]);
    if (parseInt(productsCount.rows[0].count) > 0) {
      return res.status(400).json({ success: false, error: 'Нельзя удалить пользователя с активными товарами' });
    }

    // Проверяем, что у пользователя нет активных бронирований
    const bookingsCount = await query('SELECT COUNT(*) as count FROM bookings WHERE client_id = $1 AND status NOT IN ($2, $3)', [id, 'completed', 'cancelled']);
    if (parseInt(bookingsCount.rows[0].count) > 0) {
      return res.status(400).json({ success: false, error: 'Нельзя удалить пользователя с активными бронированиями' });
    }

    // Удаляем пользователя
    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id, first_name, last_name, email, role', [id]);

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'delete_user', 'user', $2, $3, $4)
    `, [req.user.id, id, `Удаление пользователя: ${user.email}`, JSON.stringify({ email: user.email, role: user.role })]);

    res.json({
      success: true,
      message: 'Пользователь успешно удален',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка удаления пользователя:', error);
    res.status(500).json({ success: false, error: 'Ошибка удаления пользователя' });
  }
});

// Получение списка товаров для модерации
router.get('/products', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', search = '', category_id = '' } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = '';
    const params = [];

    if (status) {
      whereClause += ' AND p.status = $1';
      params.push(status);
    }

    if (search) {
      whereClause += ` AND (p.title ILIKE $${params.length + 1} OR p.description ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }

    if (category_id) {
      whereClause += ` AND p.category_id = $${params.length + 1}`;
      params.push(category_id);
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
        c.name as category_name,
        CONCAT(u.first_name, ' ', u.last_name) as seller_name,
        u.email as seller_email,
        (SELECT COUNT(*) FROM bookings WHERE product_id = p.id) as bookings_count,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.seller_id = u.id
      WHERE 1=1 ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    // Общее количество товаров
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM products p
      WHERE 1=1 ${whereClause}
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
    console.error('Ошибка получения товаров:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения товаров' });
  }
});

// Модерация товара
router.patch('/products/:id/moderate', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    console.log('🔍 Начало модерации товара...');
    const { id } = req.params;
    const { status, reason } = req.body;
    
    console.log('📦 Данные модерации:', { id, status, reason });

    // Проверяем существование товара
    const productCheck = await query('SELECT id, title, status FROM products WHERE id = $1', [id]);
    if (productCheck.rows.length === 0) {
      console.log('❌ Товар не найден:', id);
      return res.status(404).json({ success: false, error: 'Товар не найден' });
    }
    
    console.log('✅ Товар найден:', productCheck.rows[0]);

    const result = await query(`
      UPDATE products 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, title, status, seller_id
    `, [status, id]);

    console.log('✅ Товар обновлен:', result.rows[0]);

    // Логирование действия администратора
    try {
      await query(`
        INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
        VALUES ($1, 'moderate_product', 'product', $2, $3, $4)
      `, [req.user.id, id, `Модерация товара: ${status}`, JSON.stringify({ status, reason })]);
      console.log('✅ Действие залогировано');
    } catch (logError) {
      console.log('⚠️ Ошибка логирования:', logError.message);
    }

    res.json({
      success: true,
      product: result.rows[0]
    });
  } catch (error) {
    console.error('❌ Ошибка модерации товара:', error);
    console.error('Детали ошибки:', error.message);
    console.error('Стек ошибки:', error.stack);
    res.status(500).json({ success: false, error: 'Ошибка модерации товара' });
  }
});

// Обновление товара
router.put('/products/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price_per_day, status, pickup_city, pickup_address } = req.body;

    // Проверяем существование товара
    const productCheck = await query('SELECT id, title, seller_id FROM products WHERE id = $1', [id]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Товар не найден' });
    }

    const product = productCheck.rows[0];

    const result = await query(`
      UPDATE products 
      SET title = $1, description = $2, price_per_day = $3, status = $4, 
          pickup_city = $5, pickup_address = $6, updated_at = NOW()
      WHERE id = $7
      RETURNING id, title, description, price_per_day, status, pickup_city, pickup_address, updated_at
    `, [title, description, price_per_day, status, pickup_city, pickup_address, id]);

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'update_product', 'product', $2, $3, $4)
    `, [req.user.id, id, `Обновление товара: ${title}`, JSON.stringify({ title, status, price_per_day })]);

    res.json({
      success: true,
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления товара:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления товара' });
  }
});

// Удаление товара
router.delete('/products/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Проверяем существование товара
    const productCheck = await query('SELECT id, title, seller_id FROM products WHERE id = $1', [id]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Товар не найден' });
    }

    const product = productCheck.rows[0];

    // Проверяем, что у товара нет активных бронирований
    const bookingsCount = await query('SELECT COUNT(*) as count FROM bookings WHERE product_id = $1 AND status NOT IN ($2, $3, $4)', [id, 'completed', 'cancelled', 'rejected']);
    if (parseInt(bookingsCount.rows[0].count) > 0) {
      return res.status(400).json({ success: false, error: 'Нельзя удалить товар с активными бронированиями' });
    }

    // Используем безопасную функцию удаления товара
    // Она сохранит отзывы о продавце, но уберет связь с товаром
    await query('SELECT safe_delete_product($1)', [id]);
    
    // Получаем информацию об удаленном товаре для логирования
    const result = { rows: [{ id, title: product.title, seller_id: product.seller_id }] };

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'delete_product', 'product', $2, $3, $4)
    `, [req.user.id, id, `Удаление товара: ${product.title}`, JSON.stringify({ title: product.title, seller_id: product.seller_id })]);

    res.json({
      success: true,
      message: 'Товар успешно удален',
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка удаления товара:', error);
    res.status(500).json({ success: false, error: 'Ошибка удаления товара' });
  }
});

// Получение списка категорий
router.get('/categories', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const categoriesResult = await query(`
      SELECT 
        c.id,
        c.name,
        c.slug,
        c.description,
        c.icon_url,
        c.parent_id,
        c.sort_order,
        c.created_at,
        pc.name as parent_name,
        (SELECT COUNT(*) FROM products WHERE category_id = c.id) as products_count
      FROM categories c
      LEFT JOIN categories pc ON c.parent_id = pc.id
      ORDER BY c.sort_order, c.name
    `);

    res.json({
      success: true,
      categories: categoriesResult.rows
    });
  } catch (error) {
    console.error('Ошибка получения категорий:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения категорий' });
  }
});

// Создание категории
router.post('/categories', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { name, description, parent_id, icon_url, sort_order } = req.body;

    // Генерируем slug на основе названия
    const generateSlug = (name) => {
      return name
        .toLowerCase()
        .replace(/[а-яё]/g, (char) => {
          const charMap = {
            'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e',
            'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
            'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
            'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
            'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
          };
          return charMap[char] || char;
        })
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
    };

    let slug = generateSlug(name);
    let counter = 1;
    let originalSlug = slug;

    // Проверяем уникальность slug
    while (true) {
      const existingSlug = await query('SELECT id FROM categories WHERE slug = $1', [slug]);
      if (existingSlug.rows.length === 0) {
        break;
      }
      slug = `${originalSlug}-${counter}`;
      counter++;
    }

    const result = await query(`
      INSERT INTO categories (name, slug, description, parent_id, icon_url, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, slug, description, parent_id, icon_url, sort_order, created_at
    `, [name, slug, description, parent_id, icon_url, sort_order]);

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'create_category', 'category', $2, $3, $4)
    `, [req.user.id, result.rows[0].id, `Создание категории: ${name}`, JSON.stringify({ name, parent_id, slug })]);

    res.json({
      success: true,
      category: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка создания категории:', error);
    res.status(500).json({ success: false, error: 'Ошибка создания категории' });
  }
});

// Обновление категории
router.put('/categories/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, parent_id, icon_url, sort_order } = req.body;

    // Генерируем slug на основе названия, если оно изменилось
    let slug = null;
    if (name) {
      const generateSlug = (name) => {
        return name
          .toLowerCase()
          .replace(/[а-яё]/g, (char) => {
            const charMap = {
              'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e',
              'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
              'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
              'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
              'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
            };
            return charMap[char] || char;
          })
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim('-');
      };

      slug = generateSlug(name);
      let counter = 1;
      let originalSlug = slug;

      // Проверяем уникальность slug (исключая текущую категорию)
      while (true) {
        const existingSlug = await query('SELECT id FROM categories WHERE slug = $1 AND id != $2', [slug, id]);
        if (existingSlug.rows.length === 0) {
          break;
        }
        slug = `${originalSlug}-${counter}`;
        counter++;
      }
    }

    const result = await query(`
      UPDATE categories 
      SET name = $1, description = $2, parent_id = $3, icon_url = $4, sort_order = $5${slug ? ', slug = $6' : ''}
      WHERE id = ${slug ? '$7' : '$6'}
      RETURNING id, name, slug, description, parent_id, icon_url, sort_order, updated_at
    `, slug ? [name, description, parent_id, icon_url, sort_order, slug, id] : [name, description, parent_id, icon_url, sort_order, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Категория не найдена' });
    }

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'update_category', 'category', $2, $3, $4)
    `, [req.user.id, id, `Обновление категории: ${name}`, JSON.stringify({ name, parent_id, slug })]);

    res.json({
      success: true,
      category: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления категории:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления категории' });
  }
});

// Удаление категории
router.delete('/categories/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Проверка, что в категории нет товаров
    const productsCount = await query('SELECT COUNT(*) as count FROM products WHERE category_id = $1', [id]);
    if (parseInt(productsCount.rows[0].count) > 0) {
      return res.status(400).json({ success: false, error: 'Нельзя удалить категорию, содержащую товары' });
    }

    // Проверка, что нет дочерних категорий
    const childrenCount = await query('SELECT COUNT(*) as count FROM categories WHERE parent_id = $1', [id]);
    if (parseInt(childrenCount.rows[0].count) > 0) {
      return res.status(400).json({ success: false, error: 'Нельзя удалить категорию, содержащую подкатегории' });
    }

    const result = await query('DELETE FROM categories WHERE id = $1 RETURNING id, name', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Категория не найдена' });
    }

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'delete_category', 'category', $2, $3, $4)
    `, [req.user.id, id, `Удаление категории: ${result.rows[0].name}`, JSON.stringify({ name: result.rows[0].name })]);

    res.json({
      success: true,
      message: 'Категория успешно удалена'
    });
  } catch (error) {
    console.error('Ошибка удаления категории:', error);
    res.status(500).json({ success: false, error: 'Ошибка удаления категории' });
  }
});

// Получение всех чатов для администратора
router.get('/chats', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    console.log('🔍 Получение всех чатов для админа...');

    // Получаем все чаты в системе
    const result = await query(`
      SELECT 
        c.id as chat_id,
        c.user1_id,
        c.user2_id,
        u1.first_name as user1_first_name,
        u1.last_name as user1_last_name,
        u1.email as user1_email,
        u2.first_name as user2_first_name,
        u2.last_name as user2_last_name,
        u2.email as user2_email,
        c.updated_at as last_activity,
        (
          SELECT COUNT(*) 
          FROM messages m 
          WHERE m.chat_id = c.id 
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
      JOIN users u1 ON c.user1_id = u1.id
      JOIN users u2 ON c.user2_id = u2.id
      ORDER BY c.updated_at DESC
    `);

    console.log('✅ Все чаты получены для админа:', result.rows.length);

    res.json({
      success: true,
      chats: result.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения чатов для админа:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения списка чатов'
    });
  }
});

// Получение сообщений для конкретного чата (для админа)
router.get('/chats/:chatId/messages', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    console.log('🔍 Получение сообщений чата для админа...');
    const { chatId } = req.params;

    // Получаем все сообщения в чате
    const messagesResult = await query(`
      SELECT 
        m.id,
        m.message_text,
        m.sender_id,
        m.receiver_id,
        m.is_read,
        m.created_at,
        CONCAT(u.first_name, ' ', u.last_name) as sender_name,
        u.email as sender_email
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.chat_id = $1
      ORDER BY m.created_at ASC
    `, [chatId]);

    console.log('✅ Сообщения получены для админа:', messagesResult.rows.length);

    res.json({
      success: true,
      messages: messagesResult.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения сообщений для админа:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения сообщений'
    });
  }
});

// Отправка сообщения от имени админа
router.post('/chats/:chatId/messages', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    console.log('🔍 Отправка сообщения от админа...');
    const { chatId } = req.params;
    const { message_text } = req.body;
    const adminId = req.user.id;

    // Проверяем существование чата
    const chatCheck = await query('SELECT id, user1_id, user2_id FROM chats WHERE id = $1', [chatId]);
    if (chatCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Чат не найден'
      });
    }

    const chat = chatCheck.rows[0];
    const receiverId = chat.user1_id === adminId ? chat.user2_id : chat.user1_id;

    // Отправляем сообщение
    const result = await query(`
      INSERT INTO messages (chat_id, sender_id, receiver_id, message_text, is_read)
      VALUES ($1, $2, $3, $4, false)
      RETURNING id, message_text, sender_id, receiver_id, created_at
    `, [chatId, adminId, receiverId, message_text]);

    // Обновляем время последней активности чата
    await query('UPDATE chats SET updated_at = NOW() WHERE id = $1', [chatId]);

    console.log('✅ Сообщение отправлено от админа');

    res.json({
      success: true,
      message: result.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка отправки сообщения от админа:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отправки сообщения'
    });
  }
});

// Получение логов администратора
router.get('/logs', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const logsResult = await query(`
      SELECT 
        al.id,
        al.action_type,
        al.target_type,
        al.target_id,
        al.description,
        al.metadata,
        al.created_at,
        CONCAT(u.first_name, ' ', u.last_name) as admin_name
      FROM admin_logs al
      LEFT JOIN users u ON al.admin_id = u.id
      ORDER BY al.created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    // Общее количество логов
    const countResult = await query('SELECT COUNT(*) as total FROM admin_logs');

    res.json({
      success: true,
      logs: logsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Ошибка получения логов:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения логов' });
  }
});

// Получение всех пользователей для создания чатов (без пагинации)
router.get('/users/all', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const usersResult = await query(`
      SELECT 
        id,
        first_name,
        last_name,
        email,
        role,
        status,
        created_at
      FROM users 
      WHERE id != $1
      ORDER BY first_name, last_name
    `, [req.user.id]);

    res.json({
      success: true,
      users: usersResult.rows
    });
  } catch (error) {
    console.error('Ошибка получения всех пользователей:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения пользователей' });
  }
});

// Создание чата между администратором и пользователем
router.post('/chats/create', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { userId } = req.body;
    const adminId = req.user.id;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'ID пользователя обязателен' });
    }

    // Проверяем, что пользователь существует
    const userCheck = await query('SELECT id, first_name, last_name, email FROM users WHERE id = $1', [userId]);
    if (userCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Пользователь не найден' });
    }

    const user = userCheck.rows[0];

    // Проверяем, не является ли это администратор
    if (user.id === adminId) {
      return res.status(400).json({ success: false, error: 'Нельзя создать чат с самим собой' });
    }

    // Ищем существующий чат между администратором и пользователем
    const existingChat = await query(`
      SELECT id FROM chats 
      WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1)
    `, [adminId, userId]);

    let chatId;

    if (existingChat.rows.length > 0) {
      // Используем существующий чат
      chatId = existingChat.rows[0].id;
    } else {
      // Создаем новый чат
      const newChat = await query(`
        INSERT INTO chats (user1_id, user2_id)
        VALUES ($1, $2)
        RETURNING id
      `, [adminId, userId]);

      chatId = newChat.rows[0].id;
    }

    // Логирование действия администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'create_chat', 'chat', $2, $3, $4)
    `, [adminId, chatId, `Создание чата с пользователем: ${user.email}`, JSON.stringify({ user_email: user.email, user_id: userId })]);

    res.json({
      success: true,
      chat: {
        chat_id: chatId,
        user: {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email
        }
      }
    });

  } catch (error) {
    console.error('Ошибка создания чата:', error);
    res.status(500).json({ success: false, error: 'Ошибка создания чата' });
  }
});

// Удаление всех бронирований (только для администратора)
router.delete('/bookings/all', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    console.log('🗑️ Администратор запросил удаление всех бронирований');
    
    // Получаем количество бронирований для логирования
    const countResult = await query('SELECT COUNT(*) as count FROM bookings');
    const totalBookings = parseInt(countResult.rows[0].count);
    
    if (totalBookings === 0) {
      return res.json({
        success: true,
        message: 'Нет бронирований для удаления',
        deletedCount: 0
      });
    }
    
    // Временно отключаем триггер для избежания нарушения ограничений
    console.log('🔌 Отключаем триггер update_product_quantity_trigger...');
    await query('ALTER TABLE bookings DISABLE TRIGGER update_product_quantity_trigger');
    console.log('✅ Триггер отключен');
    
    try {
      // Удаляем все бронирования
      const deleteResult = await query('DELETE FROM bookings RETURNING id');
      const deletedCount = deleteResult.rows.length;
      
      // Сбрасываем available_quantity для всех товаров
      console.log('🔄 Сбрасываем available_quantity для всех товаров...');
      const resetResult = await query('UPDATE products SET available_quantity = quantity');
      console.log(`✅ Сброшено количество для ${resetResult.rowCount} товаров`);
      
      // Логирование действия администратора
      try {
        await query(`
          INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
          VALUES ($1, 'system_config', 'bookings', NULL, $2, $3)
        `, [req.user.id, `Удаление всех бронирований (${deletedCount} шт.)`, JSON.stringify({ 
          totalBookings: totalBookings,
          deletedCount: deletedCount,
          adminEmail: req.user.email
        })]);
        console.log('✅ Действие залогировано в admin_logs');
      } catch (logError) {
        console.log('⚠️ Ошибка логирования (не критично):', logError.message);
      }
      
      console.log(`✅ Удалено ${deletedCount} бронирований администратором ${req.user.email}`);
      
      res.json({
        success: true,
        message: `Все бронирования успешно удалены (${deletedCount} шт.)`,
        deletedCount: deletedCount
      });
      
    } finally {
      // Всегда включаем триггер обратно, даже если произошла ошибка
      console.log('🔌 Включаем триггер update_product_quantity_trigger обратно...');
      await query('ALTER TABLE bookings ENABLE TRIGGER update_product_quantity_trigger');
      console.log('✅ Триггер включен');
    }
    
  } catch (error) {
    console.error('❌ Ошибка удаления всех бронирований:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка удаления всех бронирований' 
    });
  }
});

// Обновление статуса бронирования администратором
router.patch('/bookings/:id/status', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { updateBookingStatus } = require('../controllers/bookingController');
    await updateBookingStatus(req, res);
  } catch (error) {
    console.error('Ошибка обновления статуса бронирования:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления статуса бронирования' });
  }
});

// ==================== УПРАВЛЕНИЕ ОТЗЫВАМИ ====================

// Получение всех отзывов для администратора
router.get('/reviews', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', status = '', rating = '' } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = '';
    const params = [];

    if (search) {
      whereClause += ' AND (p.title ILIKE $1 OR reviewer.first_name ILIKE $1 OR reviewer.last_name ILIKE $1 OR reviewed.first_name ILIKE $1 OR reviewed.last_name ILIKE $1)';
      params.push(`%${search}%`);
    }

    if (status) {
      whereClause += ` AND r.status = $${params.length + 1}`;
      params.push(status);
    }

    if (rating) {
      whereClause += ` AND r.rating = $${params.length + 1}`;
      params.push(rating);
    }

    // Получаем отзывы с информацией о пользователях и товарах
    const reviewsResult = await query(`
      SELECT 
        r.id,
        r.booking_id,
        r.reviewer_id,
        r.reviewed_id,
        r.rating,
        r.punctuality_rating,
        r.quality_rating,
        r.comment,
        r.status,
        r.created_at,
        r.updated_at,
        p.title as product_title,
        reviewer.first_name as reviewer_first_name,
        reviewer.last_name as reviewer_last_name,
        reviewer.email as reviewer_email,
        reviewer.role as reviewer_role,
        reviewed.first_name as reviewed_first_name,
        reviewed.last_name as reviewed_last_name,
        reviewed.email as reviewed_email,
        reviewed.role as reviewed_role,
        b.status as booking_status
      FROM reviews r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      JOIN users reviewed ON r.reviewed_id = reviewed.id
      WHERE 1=1 ${whereClause}
      ORDER BY r.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    // Получаем общее количество отзывов
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM reviews r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      JOIN users reviewed ON r.reviewed_id = reviewed.id
      WHERE 1=1 ${whereClause}
    `, params);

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

// Получение конкретного отзыва
router.get('/reviews/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const reviewResult = await query(`
      SELECT 
        r.*,
        p.title as product_title,
        reviewer.first_name as reviewer_first_name,
        reviewer.last_name as reviewer_last_name,
        reviewer.email as reviewer_email,
        reviewer.role as reviewer_role,
        reviewed.first_name as reviewed_first_name,
        reviewed.last_name as reviewed_last_name,
        reviewed.email as reviewed_email,
        reviewed.role as reviewed_role,
        b.status as booking_status
      FROM reviews r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      JOIN users reviewed ON r.reviewed_id = reviewed.id
      WHERE r.id = $1
    `, [id]);

    if (reviewResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Отзыв не найден' });
    }

    res.json({
      success: true,
      review: reviewResult.rows[0]
    });
  } catch (error) {
    console.error('Ошибка получения отзыва:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения отзыва' });
  }
});

// Обновление отзыва администратором
router.put('/reviews/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, punctuality_rating, quality_rating, comment, status } = req.body;

    // Проверяем существование отзыва
    const existingReview = await query('SELECT * FROM reviews WHERE id = $1', [id]);
    if (existingReview.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Отзыв не найден' });
    }

    // Обновляем отзыв
    const updateResult = await query(`
      UPDATE reviews 
      SET 
        rating = COALESCE($1, rating),
        punctuality_rating = COALESCE($2, punctuality_rating),
        quality_rating = COALESCE($3, quality_rating),
        comment = COALESCE($4, comment),
        status = COALESCE($5, status),
        updated_at = NOW()
      WHERE id = $6
      RETURNING *
    `, [rating, punctuality_rating, quality_rating, comment, status, id]);

    // Логируем действие администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'update_review', 'review', $2, $3, $4)
    `, [req.user.id, id, 'Обновление отзыва администратором', JSON.stringify({
      oldData: existingReview.rows[0],
      newData: updateResult.rows[0]
    })]);

    res.json({
      success: true,
      review: updateResult.rows[0],
      message: 'Отзыв успешно обновлен'
    });
  } catch (error) {
    console.error('Ошибка обновления отзыва:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления отзыва' });
  }
});

// Удаление отзыва администратором
router.delete('/reviews/:id', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Проверяем существование отзыва
    const existingReview = await query('SELECT * FROM reviews WHERE id = $1', [id]);
    if (existingReview.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Отзыв не найден' });
    }

    // Удаляем отзыв
    await query('DELETE FROM reviews WHERE id = $1', [id]);

    // Логируем действие администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'delete_review', 'review', $2, $3, $4)
    `, [req.user.id, id, 'Удаление отзыва администратором', JSON.stringify({
      deletedReview: existingReview.rows[0]
    })]);

    res.json({
      success: true,
      message: 'Отзыв успешно удален'
    });
  } catch (error) {
    console.error('Ошибка удаления отзыва:', error);
    res.status(500).json({ success: false, error: 'Ошибка удаления отзыва' });
  }
});

// Модерация отзыва (изменение статуса)
router.patch('/reviews/:id/moderate', authenticateToken, adminAuth.isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    // Проверяем существование отзыва
    const existingReview = await query('SELECT * FROM reviews WHERE id = $1', [id]);
    if (existingReview.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Отзыв не найден' });
    }

    // Обновляем статус отзыва
    const updateResult = await query(`
      UPDATE reviews 
      SET 
        status = $1,
        updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `, [status, id]);

    // Логируем действие администратора
    await query(`
      INSERT INTO admin_logs (admin_id, action_type, target_type, target_id, description, metadata)
      VALUES ($1, 'moderate_review', 'review', $2, $3, $4)
    `, [req.user.id, id, `Модерация отзыва: ${status}`, JSON.stringify({
      reason: reason,
      oldStatus: existingReview.rows[0].status,
      newStatus: status
    })]);

    res.json({
      success: true,
      review: updateResult.rows[0],
      message: 'Статус отзыва успешно обновлен'
    });
  } catch (error) {
    console.error('Ошибка модерации отзыва:', error);
    res.status(500).json({ success: false, error: 'Ошибка модерации отзыва' });
  }
});

// Подключаем маршруты верификации магазинов
const verificationRoutes = require('./admin/verification');
router.use('/verification', verificationRoutes);

module.exports = router; 