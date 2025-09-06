const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { autoProductViewTracker } = require('../middleware/autoViewTracker');

// Determine which column stores image URL in product_images table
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

// Получение списка товаров (публичный)
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      category = '',
      status = 'active',
      seller_id = '',
      cityId = ''
    } = req.query;

    const offset = (page - 1) * limit;
    
    // Базовый запрос
    let baseQuery = `
      SELECT 
        p.id,
        p.title,
        p.description,
        p.price_per_day,
        p.pickup_address,
        p.pickup_city,
        p.deposit_amount,
        p.min_rental_days,
        p.status,
        p.seller_id,
        p.quantity,
        p.available_quantity,
        p.delivery_type,
        p.delivery_cost,
        p.delivery_radius,
        p.rating,
        p.views_count,
        p.favorites_count,
        p.created_at,
        p.updated_at,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) AS images_count,
        c.name as category_name,
        c.id as category_id,
        u.first_name,
        u.last_name,
        u.email as seller_email,
        u.phone as seller_phone,
        city.name as seller_city,
        city.region as seller_region
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.seller_id = u.id
      LEFT JOIN seller_store_settings sss ON u.id = sss.seller_id
      LEFT JOIN cities city ON sss.city_id = city.id
      WHERE p.status = $1
    `;
    
    let countQuery = `
      SELECT COUNT(*) 
      FROM products p
      WHERE p.status = $1
    `;
    
    const queryParams = [status];
    let paramIndex = 2;

    // Добавляем фильтры
    if (search) {
      baseQuery += ` AND (p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      countQuery += ` AND (p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      queryParams.push(`%${search}%`);
      paramIndex++;
    }

    if (category) {
      baseQuery += ` AND p.category_id = $${paramIndex}`;
      countQuery += ` AND p.category_id = $${paramIndex}`;
      queryParams.push(category);
      paramIndex++;
    }

    if (seller_id) {
      baseQuery += ` AND p.seller_id = $${paramIndex}`;
      countQuery += ` AND p.seller_id = $${paramIndex}`;
      queryParams.push(seller_id);
      paramIndex++;
    }

    if (cityId) {
      baseQuery += ` AND EXISTS (SELECT 1 FROM seller_store_settings sss WHERE sss.seller_id = p.seller_id AND sss.city_id = $${paramIndex})`;
      countQuery += ` AND EXISTS (SELECT 1 FROM seller_store_settings sss WHERE sss.seller_id = p.seller_id AND sss.city_id = $${paramIndex})`;
      queryParams.push(cityId);
      paramIndex++;
    }

    // Добавляем сортировку и пагинацию
    baseQuery += ` ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    queryParams.push(parseInt(limit), offset);

    // Выполняем запросы
    const [productsResult, countResult] = await Promise.all([
      query(baseQuery, queryParams),
      query(countQuery, queryParams.slice(0, -2)) // Убираем LIMIT и OFFSET
    ]);

    const products = productsResult.rows;
    const total = parseInt(countResult.rows[0].count);
    const pages = Math.ceil(total / limit);

    // Получаем изображения для каждого товара
    const col = await resolveProductImagesUrlColumn();
    for (let product of products) {
      const imagesResult = await query(
        `SELECT id, ${col} as image_url, sort_order, is_primary FROM product_images WHERE product_id = $1 ORDER BY sort_order`,
        [product.id]
      );
      product.images = imagesResult.rows;
      
      // Получаем главное изображение
      const mainImageResult = await query(
        `SELECT ${col} as image_url FROM product_images WHERE product_id = $1 ORDER BY is_primary DESC, sort_order LIMIT 1`,
        [product.id]
      );
      product.main_image = mainImageResult.rows[0]?.image_url || null;
    }

    res.json({
      success: true,
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages
      }
    });
  } catch (error) {
    console.error('Ошибка получения товаров:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения товаров' });
  }
});

// Получение конкретного товара (публичный)
router.get('/:id', autoProductViewTracker, async (req, res) => {
  try {
    const { id } = req.params;

    const colForPrimary = await resolveProductImagesUrlColumn();
    const productResult = await query(`
      SELECT 
        p.id,
        p.title,
        p.description,
        p.price_per_day,
        p.pickup_address,
        p.deposit_amount,
        p.min_rental_days,
        p.status,
        p.quantity,
        p.available_quantity,
        p.delivery_type,
        p.delivery_cost,
        p.delivery_radius,
        p.created_at,
        p.updated_at,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) AS images_count,
        c.name as category_name,
        c.id as category_id,
        u.id as seller_id,
        u.first_name,
        u.last_name,
        u.email as seller_email,
        u.phone as seller_phone,
        city.name as seller_city,
        city.region as seller_region,
        (
          SELECT pi.${colForPrimary}
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.is_primary DESC, pi.sort_order
          LIMIT 1
        ) as primary_image
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.seller_id = u.id
      LEFT JOIN seller_store_settings sss ON u.id = sss.seller_id
      LEFT JOIN cities city ON sss.city_id = city.id
      WHERE p.id = $1 AND p.status = 'active'
    `, [id]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Товар не найден' });
    }

    const product = productResult.rows[0];

    // Получаем изображения товара
    try {
      const col = await resolveProductImagesUrlColumn();
      const imagesResult = await query(
        `SELECT id, ${col} as image_url, sort_order, is_primary FROM product_images WHERE product_id = $1 ORDER BY sort_order`,
        [id]
      );
      product.images = imagesResult.rows;
      console.log(`🖼️ Изображения товара ${id}: ${imagesResult.rows.length}`);
      if (imagesResult.rows[0]) {
        console.log('   Первое изображение:', imagesResult.rows[0].image_url);
      }
    } catch (error) {
      console.log('⚠️ Ошибка получения изображений товара:', error.message);
      product.images = [];
    }

    // Получаем адреса товара
    try {
      const addressesResult = await query(`
        SELECT 
          sa.id,
          sa.name,
          sa.address,
          sa.lat,
          sa.lng
        FROM product_addresses pa
        JOIN seller_addresses sa ON pa.address_id = sa.id
        WHERE pa.product_id = $1 AND sa.is_active = true
        ORDER BY sa.display_order, sa.name
      `, [id]);
      product.addresses = addressesResult.rows;
    } catch (error) {
      console.log('⚠️ Ошибка получения адресов товара:', error.message);
      product.addresses = [];
    }

    // Получаем отзывы о товаре
    try {
      const reviewsResult = await query(`
        SELECT 
          r.id,
          r.rating,
          r.comment,
          r.created_at,
          u.first_name,
          u.last_name
        FROM reviews r
        LEFT JOIN users u ON r.user_id = u.id
        WHERE r.product_id = $1 AND r.status = 'approved'
        ORDER BY r.created_at DESC
        LIMIT 10
      `, [id]);
      product.reviews = reviewsResult.rows;
    } catch (error) {
      console.log('⚠️ Ошибка получения отзывов товара:', error.message);
      product.reviews = [];
    }

    // Получаем статистику отзывов
    try {
      const statsResult = await query(`
        SELECT 
          COUNT(*) as total_reviews,
          AVG(rating) as average_rating
        FROM reviews 
        WHERE product_id = $1 AND status = 'approved'
      `, [id]);
      product.review_stats = statsResult.rows[0];
    } catch (error) {
      console.log('⚠️ Ошибка получения статистики отзывов:', error.message);
      product.review_stats = { total_reviews: 0, average_rating: 0 };
    }

    // Получаем информацию о забронированных товарах
    try {
      const bookedItemsResult = await query(`
        SELECT 
          b.quantity as booked_quantity,
          b.start_date,
          b.end_date,
          b.status
        FROM bookings b
        WHERE b.product_id = $1 
          AND b.status IN ('in_progress')
          AND b.end_date >= CURRENT_DATE
        ORDER BY b.start_date
      `, [id]);
      
      product.booked_items = bookedItemsResult.rows;
      
      // Рассчитываем общее количество забронированных товаров
      const totalBookedQuantity = bookedItemsResult.rows.reduce((sum, item) => sum + parseInt(item.booked_quantity), 0);
      product.total_booked_quantity = totalBookedQuantity;
      
      // Рассчитываем доступное количество
      product.available_quantity = Math.max(0, (product.quantity || 1) - totalBookedQuantity);
      
    } catch (error) {
      console.log('⚠️ Ошибка получения информации о забронированных товарах:', error.message);
      product.booked_items = [];
      product.total_booked_quantity = 0;
      product.available_quantity = product.quantity || 1;
    }

    res.json({
      success: true,
      product
    });
  } catch (error) {
    console.error('❌ Ошибка получения товара:', error);
    console.error('Детали ошибки:', error.message);
    console.error('Стек ошибки:', error.stack);
    res.status(500).json({ success: false, error: 'Ошибка получения товара' });
  }
});

// Создание товара (требует аутентификации продавца)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Проверяем, что пользователь является продавцом
    if (req.user.role !== 'seller' && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        error: 'Только продавцы могут создавать товары' 
      });
    }

    const {
      title,
      description,
      price_per_day,
      quantity = 1,
      available_quantity,
      category_id,
      pickup_address,
      deposit_amount = 0,
      delivery_type = 'pickup',
      delivery_cost = 0,
      delivery_radius = 10,
      address_ids = []
    } = req.body;

    // Валидация обязательных полей
    if (!title || !price_per_day) {
      return res.status(400).json({
        success: false,
        error: 'Необходимо заполнить название и цену'
      });
    }

    // Проверяем, что указанные адреса принадлежат продавцу
    if (address_ids && address_ids.length > 0) {
      const addressCheck = await query(`
        SELECT COUNT(*) as count
        FROM seller_addresses
        WHERE id = ANY($1) AND seller_id = $2
      `, [address_ids, req.user.id]);

      if (addressCheck.rows[0].count !== address_ids.length) {
        return res.status(400).json({
          success: false,
          error: 'Один или несколько указанных адресов не принадлежат вам'
        });
      }
    }

    // Создаем товар
    const result = await query(`
      INSERT INTO products (
        seller_id, 
        category_id, 
        title, 
        description, 
        price_per_day, 
        quantity, 
        available_quantity, 
        pickup_address, 
        deposit_amount,
        delivery_type,
        delivery_cost,
        delivery_radius,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `, [
      req.user.id,
      category_id || null,
      title,
      description || '',
      price_per_day,
      quantity,
      available_quantity || quantity,
      pickup_address || '',
      deposit_amount,
      delivery_type,
      delivery_cost,
      delivery_radius,
      'active'
    ]);

    const product = result.rows[0];

    // Связываем товар с адресами
    if (address_ids && address_ids.length > 0) {
      for (const addressId of address_ids) {
        await query(`
          INSERT INTO product_addresses (product_id, address_id)
          VALUES ($1, $2)
        `, [product.id, addressId]);
      }
    }

    // Получаем полную информацию о товаре с адресами
    const fullProductResult = await query(`
      SELECT 
        p.*,
        c.name as category_name,
        ARRAY_AGG(sa.id) as address_ids,
        ARRAY_AGG(sa.name) as address_names,
        ARRAY_AGG(sa.address) as address_addresses
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_addresses pa ON p.id = pa.product_id
      LEFT JOIN seller_addresses sa ON pa.address_id = sa.id
      WHERE p.id = $1
      GROUP BY p.id, c.name
    `, [product.id]);

    const fullProduct = fullProductResult.rows[0];

    res.status(201).json({
      success: true,
      product: fullProduct
    });
  } catch (error) {
    console.error('❌ Ошибка создания товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка создания товара' 
    });
  }
});

// Получение категорий (публичный)
router.get('/categories/list', async (req, res) => {
  try {
    const categoriesResult = await query(`
      SELECT 
        c.id,
        c.name,
        c.description,
        COUNT(p.id) as products_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
      GROUP BY c.id, c.name, c.description
      ORDER BY c.name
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

module.exports = router; 