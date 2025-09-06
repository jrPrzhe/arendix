const express = require('express');
const router = express.Router();
const { query } = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Настройка multer для загрузки изображений
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../../uploads/products');
    // Создаем папку, если её нет
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 10 // максимум 10 файлов
  },
  fileFilter: (req, file, cb) => {
    // Проверяем тип файла
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только изображения'), false);
    }
  }
});

const requireSeller = requireRole(['seller']);

// ===== МАРШРУТЫ ДЛЯ УПРАВЛЕНИЯ ВИДИМОСТЬЮ =====

// Получение текущей видимости товара
router.get('/:productId/visibility', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id, show_in_store FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его просмотр' 
      });
    }

    const product = ownershipCheck.rows[0];

    res.json({
      success: true,
      visibility: {
        product_id: productId,
        show_in_store: product.show_in_store,
        is_visible: product.show_in_store
      }
    });

  } catch (error) {
    console.error('Ошибка получения видимости товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка получения видимости товара' 
    });
  }
});

// Обновление видимости товара
router.put('/:productId/visibility', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;
    const { show_in_store } = req.body;

    // Валидация входных данных
    if (typeof show_in_store !== 'boolean') {
      return res.status(400).json({ 
        success: false, 
        error: 'Поле show_in_store должно быть boolean значением' 
      });
    }

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id, status FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его редактирование' 
      });
    }

    const product = ownershipCheck.rows[0];

    // Если товар забронирован, запрещаем изменение видимости
    if (product.status === 'booked') {
      return res.status(400).json({ 
        success: false, 
        error: 'Нельзя изменять видимость забронированного товара' 
      });
    }

    // Обновляем видимость товара
    const updateResult = await query(`
      UPDATE products 
      SET show_in_store = $1, updated_at = NOW()
      WHERE id = $2 AND seller_id = $3
      RETURNING id, show_in_store, updated_at
    `, [show_in_store, productId, sellerId]);

    if (updateResult.rows.length === 0) {
      return res.status(500).json({ 
        success: false, 
        error: 'Ошибка обновления видимости товара' 
      });
    }

    const updatedProduct = updateResult.rows[0];

    res.json({
      success: true,
      message: `Видимость товара успешно ${show_in_store ? 'включена' : 'отключена'}`,
      visibility: {
        product_id: productId,
        show_in_store: updatedProduct.show_in_store,
        is_visible: updatedProduct.show_in_store,
        updated_at: updatedProduct.updated_at
      }
    });

  } catch (error) {
    console.error('Ошибка обновления видимости товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка обновления видимости товара' 
    });
  }
});

// ===== МАРШРУТЫ ДЛЯ ИЗОБРАЖЕНИЙ =====

// Получение фотографий товара
router.get('/:productId/images', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;

    console.log('🖼️ Запрос изображений товара:', { productId, sellerId });

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      console.log('❌ Товар не найден или не принадлежит продавцу');
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его просмотр' 
      });
    }

    console.log('✅ Товар найден, получаем изображения...');

    // Получаем фотографии товара
    const imagesResult = await query(`
      SELECT 
        id,
        image_url,
        is_primary as is_main,
        created_at,
        ROW_NUMBER() OVER (ORDER BY is_primary DESC, created_at ASC) as display_order
      FROM product_images 
      WHERE product_id = $1 
      ORDER BY is_primary DESC, sort_order ASC, created_at ASC
    `, [productId]);

    console.log('📸 Найдено изображений:', imagesResult.rows.length);
    console.log('📋 Детали изображений:', imagesResult.rows);

    res.json({
      success: true,
      images: imagesResult.rows.map(img => ({
        ...img,
        is_primary: img.is_main // Соответствие фронтенду
      }))
    });

  } catch (error) {
    console.error('Ошибка получения фотографий товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка получения фотографий' 
    });
  }
});


// Удаление фотографии
router.delete('/:productId/images/:imageId', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;
    const imageId = req.params.imageId;

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его редактирование' 
      });
    }

    // Проверяем, что фотография принадлежит товару
    const imageCheck = await query(`
      SELECT id, is_primary as is_main FROM product_images WHERE id = $1 AND product_id = $2
    `, [imageId, productId]);

    if (imageCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Фотография не найдена' 
      });
    }

    const image = imageCheck.rows[0];

    // Если удаляем главную фотографию, нужно установить другую как главную
    if (image.is_main) {
      // Находим следующую фотографию для установки как главной
      const nextImageResult = await query(`
        SELECT id FROM product_images 
        WHERE product_id = $1 AND id != $2 
        ORDER BY created_at ASC 
        LIMIT 1
      `, [productId, imageId]);

      if (nextImageResult.rows.length > 0) {
        // Устанавливаем следующую фотографию как главную
        await query(`
          UPDATE product_images 
          SET is_primary = true 
          WHERE id = $1
        `, [nextImageResult.rows[0].id]);
      }
    }

    // Удаляем фотографию
    await query(`
      DELETE FROM product_images WHERE id = $1
    `, [imageId]);

    res.json({
      success: true,
      message: 'Фотография успешно удалена'
    });

  } catch (error) {
    console.error('Ошибка удаления фотографии:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка удаления фотографии' 
    });
  }
});

// ===== ОСНОВНЫЕ МАРШРУТЫ ДЛЯ ТОВАРОВ =====

// Получение товаров продавца
router.get('/', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { page = 1, limit = 10, status = '', search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    console.log('🔍 Получение товаров продавца:', {
      sellerId,
      page,
      limit,
      status,
      search,
      offset,
      userObject: req.user, // Добавляем полный объект пользователя для диагностики
      userIdFromToken: req.user.userId,
      idFromUser: req.user.id
    });
    
    let whereClause = 'p.seller_id = $1';
    const params = [sellerId];

    if (status) {
      whereClause += ' AND p.status = $2';
      params.push(status);
    }

    if (search) {
      whereClause += ` AND (p.title ILIKE $${params.length + 1} OR p.description ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }

    // Добавляем параметры LIMIT и OFFSET
    const limitParam = parseInt(limit);
    const offsetParam = parseInt(offset);
    
    console.log('📋 Параметры запроса:', {
      whereClause,
      params,
      limitParam,
      offsetParam
    });

    // Добавляем дополнительную проверку - ищем товары напрямую
    console.log('🔍 Дополнительная проверка - поиск товаров для продавца:', sellerId);
    const directCheckResult = await query(`
      SELECT COUNT(*) as direct_count FROM products WHERE seller_id = $1
    `, [sellerId]);
    console.log('📊 Прямая проверка товаров:', directCheckResult.rows[0]);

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
        p.quantity,
        p.available_quantity,
        p.pickup_address,
        p.deposit_amount,
        p.min_rental_days,
        p.delivery_type,
        p.delivery_cost,
        p.delivery_radius,
        c.name as category_name,
        (
          SELECT json_agg(
            json_build_object(
              'id', pi.id,
              'image_url', pi.image_url,
              'is_main', pi.is_primary,
              'display_order', pi.sort_order
            ) ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.created_at ASC
          )
          FROM product_images pi 
          WHERE pi.product_id = p.id
        ) as images,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count,
        (SELECT COUNT(*) FROM bookings WHERE product_id = p.id) as total_bookings,
        (SELECT COUNT(*) FROM bookings WHERE product_id = p.id AND status IN ('confirmed', 'in_progress', 'ready', 'paid')) as active_bookings
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limitParam, offsetParam]);

    console.log('📦 Результат запроса товаров:', {
      found: productsResult.rows.length,
      firstProduct: productsResult.rows[0] || null
    });

    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM products p
      WHERE ${whereClause}
    `, params);

    console.log('📊 Общее количество товаров:', countResult.rows[0].total);

    res.json({
      success: true,
      products: productsResult.rows.map(row => ({
        ...row,
        images: row.images || [],
        images_count: row.images_count || 0
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].total),
        pages: Math.ceil(countResult.rows[0].total / limit)
      }
    });
  } catch (error) {
    console.error('❌ Ошибка получения товаров продавца:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения товаров' });
  }
});

// Получение детальной информации о товаре для редактирования
router.get('/:id', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.id;

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его просмотр' 
      });
    }

    // Получаем информацию о товаре
    const productResult = await query(`
      SELECT 
        p.id,
        p.title,
        p.description,
        p.price_per_day,
        p.category_id,
        p.quantity,
        p.available_quantity,
        p.pickup_address,
        p.deposit_amount,
        p.min_rental_days,
        p.delivery_type,
        p.delivery_cost,
        p.delivery_radius,
        p.status,
        p.created_at,
        p.updated_at,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
    `, [productId]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден' 
      });
    }

    const product = productResult.rows[0];

    // Получаем фотографии товара
    const imagesResult = await query(`
      SELECT 
        id,
        image_url,
        is_primary as is_main,
        created_at,
        sort_order as display_order
      FROM product_images 
      WHERE product_id = $1 
      ORDER BY is_primary DESC, sort_order ASC, created_at ASC
    `, [productId]);

    res.json({
      success: true,
      product: {
        ...product,
        images: imagesResult.rows
      }
    });

  } catch (error) {
    console.error('Ошибка получения товара для редактирования:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка получения товара' 
    });
  }
});

// Создание нового товара
router.post('/', authenticateToken, requireSeller, upload.array('images', 10), async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { 
      title, 
      description, 
      price_per_day, 
      category_id, 
      quantity = 1,
      pickup_address,
      deposit_amount = 0,
      min_rental_days = 1,
      delivery_type = 'pickup',
      delivery_cost = 0,
      delivery_radius = 10,
      available_quantity,
      weight,
      dimensions
    } = req.body;

    // Валидация обязательных полей
    if (!title || !description || !price_per_day || !category_id) {
      return res.status(400).json({ 
        success: false, 
        error: 'Необходимо заполнить все обязательные поля: название, описание, цена за день, категория' 
      });
    }

    // Проверяем, что цена положительная
    if (parseFloat(price_per_day) <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Цена за день должна быть положительным числом' 
      });
    }

    // Нормализуем числовые поля - преобразуем пустые строки в значения по умолчанию
    const normalizedDepositAmount = deposit_amount === '' || deposit_amount === null || deposit_amount === undefined ? 0 : parseFloat(deposit_amount) || 0;
    const normalizedMinRentalDays = min_rental_days === '' || min_rental_days === null || min_rental_days === undefined ? 1 : parseInt(min_rental_days) || 1;
    const normalizedDeliveryCost = delivery_cost === '' || delivery_cost === null || delivery_cost === undefined ? 0 : parseFloat(delivery_cost) || 0;
    const normalizedDeliveryRadius = delivery_radius === '' || delivery_radius === null || delivery_radius === undefined ? 10 : parseInt(delivery_radius) || 10;

    // Проверяем, что категория существует
    const categoryCheck = await query('SELECT id FROM categories WHERE id = $1', [category_id]);
    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Указанная категория не существует' 
      });
    }

    // Парсим и валидируем габариты
    let parsedDimensions = null;
    if (dimensions) {
      try {
        parsedDimensions = typeof dimensions === 'string' ? JSON.parse(dimensions) : dimensions;
      } catch (e) {
        return res.status(400).json({ success: false, error: 'Неверный формат поля dimensions (ожидается JSON)' });
      }
      // Базовая валидация значений: числа 1..9999
      for (const key of Object.keys(parsedDimensions)) {
        const value = parseFloat(parsedDimensions[key]);
        if (!Number.isFinite(value) || value < 1 || value > 9999) {
          return res.status(400).json({ success: false, error: `Недопустимое значение для поля ${key}. Разрешены числа от 1 до 9999` });
        }
      }
    }

    const normalizedWeight = weight === '' || weight === null || weight === undefined ? null : parseFloat(weight);
    if (normalizedWeight !== null && (!Number.isFinite(normalizedWeight) || normalizedWeight < 0 || normalizedWeight > 9999)) {
      return res.status(400).json({ success: false, error: 'Недопустимое значение веса. Разрешены числа от 0 до 9999 кг' });
    }

    // Создаем товар
    const productResult = await query(`
      INSERT INTO products (
        title, description, price_per_day, category_id, seller_id, status, quantity, 
        available_quantity, pickup_address, deposit_amount, min_rental_days, 
        delivery_type, delivery_cost, delivery_radius, dimensions, weight, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, 'moderation', $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
      RETURNING id, title, description, price_per_day, category_id, status, quantity, 
                available_quantity, pickup_address, deposit_amount, min_rental_days, 
                delivery_type, delivery_cost, delivery_radius, dimensions, weight, created_at
    `, [
      title, 
      description, 
      price_per_day, 
      category_id, 
      sellerId, 
      quantity, 
      available_quantity || quantity,
      pickup_address || '',
      normalizedDepositAmount,
      normalizedMinRentalDays,
      delivery_type,
      normalizedDeliveryCost,
      normalizedDeliveryRadius,
      parsedDimensions ? JSON.stringify(parsedDimensions) : null,
      normalizedWeight
    ]);

    if (productResult.rows.length === 0) {
      return res.status(500).json({ 
        success: false, 
        error: 'Ошибка создания товара' 
      });
    }

    const newProduct = productResult.rows[0];

    // Обрабатываем изображения, если они есть
    if (req.files && req.files.length > 0) {
      console.log('🖼️ Обрабатываем загруженные изображения:', req.files.length, 'файлов');
      
      const imagePromises = req.files.map(async (file, index) => {
        const imageUrl = `uploads/products/${file.filename}`;
        const isPrimary = index === 0; // Первое изображение - основное
        
        console.log(`📁 Путь к изображению: ${imageUrl}`);
        console.log(`📁 Полный путь: ${path.join(__dirname, '../../../uploads/products', file.filename)}`);
        
        // Проверяем, что файл физически существует
        const fullPath = path.join(__dirname, '../../../uploads/products', file.filename);
        if (fs.existsSync(fullPath)) {
          console.log(`✅ Файл физически существует: ${fullPath}`);
        } else {
          console.log(`❌ Файл не найден: ${fullPath}`);
        }
        
        try {
          const imageResult = await query(`
            INSERT INTO product_images (product_id, image_url, is_primary, created_at)
            VALUES ($1, $2, $3, NOW())
            RETURNING id, image_url, is_primary
          `, [newProduct.id, imageUrl, isPrimary]);
          
          return imageResult.rows[0];
        } catch (error) {
          console.error('❌ Ошибка сохранения изображения:', error);
          return null;
        }
      });
      
      const savedImages = await Promise.all(imagePromises);
      const validImages = savedImages.filter(img => img !== null);
      
      console.log('✅ Сохранено изображений:', validImages.length);
    }

    // Получаем название категории
    const categoryResult = await query('SELECT name FROM categories WHERE id = $1', [category_id]);
    const categoryName = categoryResult.rows[0]?.name || 'Неизвестная категория';

    // Получаем актуальные изображения товара для ответа
    const imagesResult = await query(`
      SELECT 
        id,
        image_url,
        is_primary,
        sort_order,
        created_at
      FROM product_images 
      WHERE product_id = $1 
      ORDER BY is_primary DESC, sort_order ASC, created_at ASC
    `, [newProduct.id]);

    console.log('📸 Изображения нового товара для ответа:', imagesResult.rows);

    res.status(201).json({
      success: true,
      message: 'Товар успешно создан и отправлен на модерацию',
      product: {
        ...newProduct,
        category_name: categoryName,
        images: imagesResult.rows,
        images_count: imagesResult.rows.length
      }
    });

  } catch (error) {
    console.error('Ошибка создания товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка создания товара' 
    });
  }
});

// Обновление товара
router.put('/:id', authenticateToken, requireSeller, upload.array('images', 10), async (req, res) => {
  // Устанавливаем таймаут для предотвращения зависания
  req.setTimeout(30000); // 30 секунд
  
  try {
    const sellerId = req.user.id;
    const productId = req.params.id;
    
    // Логируем входящие данные для отладки
    console.log('📥 Входящие данные для обновления товара:', {
      productId,
      sellerId,
      body: req.body,
      contentType: req.headers['content-type'],
      bodyKeys: Object.keys(req.body),
      files: req.files ? req.files.length : 0
    });
    
    // Проверяем, что есть данные для обновления
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Не переданы данные для обновления товара' 
      });
    }
    
    const { 
      title, 
      description, 
      price_per_day, 
      category_id, 
      quantity,
      pickup_address,
      deposit_amount,
      min_rental_days,
      delivery_type,
      delivery_cost,
      delivery_radius,
      available_quantity,
      weight,
      dimensions
    } = req.body;

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id, status FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его редактирование' 
      });
    }

    const product = ownershipCheck.rows[0];

    // Если товар уже забронирован, запрещаем редактирование
    if (product.status === 'booked') {
      return res.status(400).json({ 
        success: false, 
        error: 'Нельзя редактировать забронированный товар' 
      });
    }

    // Логируем значения полей для отладки
    console.log('🔍 Значения полей для валидации:', {
      title: title,
      titleType: typeof title,
      titleLength: title ? title.length : 0,
      description: description,
      descriptionType: typeof description,
      descriptionLength: description ? description.length : 0,
      price_per_day: price_per_day,
      priceType: typeof price_per_day,
      category_id: category_id,
      categoryType: typeof category_id,
      quantity: quantity,
      quantityType: typeof quantity,
      pickup_address: pickup_address,
      deposit_amount: deposit_amount,
      min_rental_days: min_rental_days,
      delivery_type: delivery_type,
      delivery_cost: delivery_cost,
      delivery_radius: delivery_radius,
      available_quantity: available_quantity
    });
    
    // Валидация обязательных полей
    if (!title || (typeof title === 'string' && title.trim() === '')) {
      console.log('❌ Валидация не пройдена: пустое название');
      return res.status(400).json({ 
        success: false, 
        error: 'Название товара обязательно' 
      });
    }
    
    if (!description || (typeof description === 'string' && description.trim() === '')) {
      console.log('❌ Валидация не пройдена: пустое описание');
      return res.status(400).json({ 
        success: false, 
        error: 'Описание товара обязательно' 
      });
    }
    
    if (!price_per_day || parseFloat(price_per_day) <= 0) {
      console.log('❌ Валидация не пройдена: неверная цена');
      return res.status(400).json({ 
        success: false, 
        error: 'Цена за день должна быть положительным числом' 
      });
    }
    
    if (!category_id || (typeof category_id === 'string' && category_id.trim() === '') || category_id === 'undefined') {
      console.log('❌ Валидация не пройдена: пустая категория');
      return res.status(400).json({ 
        success: false, 
        error: 'Категория товара обязательна' 
      });
    }
    
    // Валидация числовых полей
    if (!quantity || parseFloat(quantity) < 1) {
      console.log('❌ Валидация не пройдена: неверное количество');
      return res.status(400).json({ 
        success: false, 
        error: 'Количество товара должно быть не менее 1' 
      });
    }
    
    if (deposit_amount && parseFloat(deposit_amount) < 0) {
      console.log('❌ Валидация не пройдена: отрицательный залог');
      return res.status(400).json({ 
        success: false, 
        error: 'Залог не может быть отрицательным' 
      });
    }
    
    if (min_rental_days && parseFloat(min_rental_days) < 1) {
      console.log('❌ Валидация не пройдена: минимальный срок аренды');
      return res.status(400).json({ 
        success: false, 
        error: 'Минимальный срок аренды должен быть не менее 1 дня' 
      });
    }
    
    console.log('✅ Валидация пройдена успешно');

    // Нормализуем числовые поля - преобразуем пустые строки в значения по умолчанию
    const normalizedDepositAmount = deposit_amount === '' || deposit_amount === null || deposit_amount === undefined ? 0 : parseFloat(deposit_amount) || 0;
    const normalizedMinRentalDays = min_rental_days === '' || min_rental_days === null || min_rental_days === undefined ? 1 : parseInt(min_rental_days) || 1;
    const normalizedDeliveryCost = delivery_cost === '' || delivery_cost === null || delivery_cost === undefined ? 0 : parseFloat(delivery_cost) || 0;
    const normalizedDeliveryRadius = delivery_radius === '' || delivery_radius === null || delivery_radius === undefined ? 10 : parseInt(delivery_radius) || 10;

    // Цена уже проверена выше в валидации обязательных полей

    // Проверяем, что категория существует
    const categoryCheck = await query('SELECT id FROM categories WHERE id = $1', [category_id]);
    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Указанная категория не существует' 
      });
    }

    // Парсим и валидируем габариты
    let parsedDimensions = null;
    if (dimensions) {
      try {
        parsedDimensions = typeof dimensions === 'string' ? JSON.parse(dimensions) : dimensions;
      } catch (e) {
        return res.status(400).json({ success: false, error: 'Неверный формат поля dimensions (ожидается JSON)' });
      }
      for (const key of Object.keys(parsedDimensions)) {
        const value = parseFloat(parsedDimensions[key]);
        if (!Number.isFinite(value) || value < 1 || value > 9999) {
          return res.status(400).json({ success: false, error: `Недопустимое значение для поля ${key}. Разрешены числа от 1 до 9999` });
        }
      }
    }
    const normalizedWeight = weight === '' || weight === null || weight === undefined ? null : parseFloat(weight);
    if (normalizedWeight !== null && (!Number.isFinite(normalizedWeight) || normalizedWeight < 0 || normalizedWeight > 9999)) {
      return res.status(400).json({ success: false, error: 'Недопустимое значение веса. Разрешены числа от 0 до 9999 кг' });
    }

    // Обновляем товар
    const updateResult = await query(`
      UPDATE products 
      SET title = $1, description = $2, price_per_day = $3, category_id = $4, 
          quantity = $5, available_quantity = COALESCE($6, LEAST($5, available_quantity)), 
          pickup_address = $7, deposit_amount = $8, min_rental_days = $9,
          delivery_type = $10, delivery_cost = $11, delivery_radius = $12,
          dimensions = $13, weight = $14,
          status = 'moderation', updated_at = NOW()
      WHERE id = $15 AND seller_id = $16
      RETURNING id, title, description, price_per_day, category_id, status, quantity, available_quantity, 
                pickup_address, deposit_amount, min_rental_days, delivery_type, delivery_cost, delivery_radius, dimensions, weight, updated_at
    `, [
      title, 
      description, 
      price_per_day, 
      category_id, 
      quantity, 
      available_quantity,
      pickup_address || '',
      normalizedDepositAmount,
      normalizedMinRentalDays,
      delivery_type || 'pickup',
      normalizedDeliveryCost,
      normalizedDeliveryRadius,
      parsedDimensions ? JSON.stringify(parsedDimensions) : null,
      normalizedWeight,
      productId, 
      sellerId
    ]);

    if (updateResult.rows.length === 0) {
      return res.status(500).json({ 
        success: false, 
        error: 'Ошибка обновления товара' 
      });
    }

    const updatedProduct = updateResult.rows[0];

    // Обрабатываем изображения, если они есть
    if (req.files && req.files.length > 0) {
      console.log('🖼️ Обрабатываем загруженные изображения:', req.files.length, 'файлов');
      
      // Убираем дубликаты файлов по имени
      const uniqueFiles = req.files.filter((file, index, self) => 
        index === self.findIndex(f => f.originalname === file.originalname)
      );
      
      if (uniqueFiles.length !== req.files.length) {
        console.log(`⚠️ Обнаружены дубликаты: ${req.files.length} -> ${uniqueFiles.length} уникальных файлов`);
      }
      
      try {
        // ТОЛЬКО если загружаются новые изображения, удаляем старые
        await query('DELETE FROM product_images WHERE product_id = $1', [productId]);
        console.log('🗑️ Старые изображения удалены для замены новыми');
        
        // Добавляем новые изображения
        for (let i = 0; i < uniqueFiles.length; i++) {
          const file = uniqueFiles[i];
          console.log(`📸 Обрабатываем файл ${i + 1}:`, file.originalname, file.size, 'байт');
          
                  // Файл уже сохранен multer, используем его путь
        const imageUrl = `uploads/products/${file.filename}`;
        
        console.log(`📁 Путь к изображению: ${imageUrl}`);
        console.log(`📁 Полный путь: ${path.join(__dirname, '../../../uploads/products', file.filename)}`);
        
        // Проверяем, что файл физически существует
        const fullPath = path.join(__dirname, '../../../uploads/products', file.filename);
        if (fs.existsSync(fullPath)) {
          console.log(`✅ Файл физически существует: ${fullPath}`);
        } else {
          console.log(`❌ Файл не найден: ${fullPath}`);
        }
        
        // Добавляем запись в базу данных
        const isPrimary = i === 0; // Первое изображение - главное
        const insertResult = await query(`
          INSERT INTO product_images (product_id, image_url, is_primary, sort_order, created_at)
          VALUES ($1, $2, $3, $4, NOW())
          RETURNING id
        `, [productId, imageUrl, isPrimary, i]);
        
        console.log(`✅ Изображение ${i + 1} добавлено в базу данных с ID: ${insertResult.rows[0]?.id}`);
        }
        
        console.log('🎉 Все изображения успешно обработаны');
      } catch (imageError) {
        console.error('❌ Ошибка обработки изображений:', imageError);
        // Не прерываем выполнение, только логируем ошибку
      }
    } else {
      console.log('ℹ️ Изображения не загружены');
    }

    // Получаем название категории
    const categoryResult = await query('SELECT name FROM categories WHERE id = $1', [category_id]);
    const categoryName = categoryResult.rows[0]?.name || 'Неизвестная категория';

    // Получаем актуальные изображения товара для ответа
    const imagesResult = await query(`
      SELECT 
        id,
        image_url,
        is_primary,
        sort_order,
        created_at
      FROM product_images 
      WHERE product_id = $1 
      ORDER BY is_primary DESC, sort_order ASC, created_at ASC
    `, [productId]);

    console.log('📸 Изображения товара для ответа:', imagesResult.rows);

    res.json({
      success: true,
      message: 'Товар успешно обновлен и отправлен на модерацию',
      product: {
        ...updatedProduct,
        category_name: categoryName,
        images: imagesResult.rows,
        images_count: imagesResult.rows.length
      }
    });

  } catch (error) {
    console.error('Ошибка обновления товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка обновления товара' 
    });
  }
});

// Удаление товара
router.delete('/:id', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.id;

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id, status FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его удаление' 
      });
    }

    const product = ownershipCheck.rows[0];

    // Если товар забронирован, запрещаем удаление
    if (product.status === 'booked') {
      return res.status(400).json({ 
        success: false, 
        error: 'Нельзя удалить забронированный товар' 
      });
    }

    // Проверяем, есть ли активные бронирования
    const activeBookingsCheck = await query(`
      SELECT COUNT(*) as count FROM bookings 
      WHERE product_id = $1 AND status IN ('confirmed', 'in_progress')
    `, [productId]);

    if (parseInt(activeBookingsCheck.rows[0].count) > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Нельзя удалить товар с активными бронированиями' 
      });
    }

    // Проверяем, что товар принадлежит продавцу
    const productCheck = await query('SELECT id FROM products WHERE id = $1 AND seller_id = $2', [productId, sellerId]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав для его удаления' 
      });
    }

    // Используем безопасную функцию удаления товара
    // Она сохранит отзывы о продавце, но уберет связь с товаром
    await query('SELECT safe_delete_product($1)', [productId]);

    res.json({
      success: true,
      message: 'Товар успешно удален'
    });

  } catch (error) {
    console.error('Ошибка удаления товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка удаления товара' 
    });
  }
});

// Установка главного изображения товара
router.patch('/:productId/images/:imageId/primary', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;
    const imageId = req.params.imageId;

    console.log(`🖼️ Установка главного изображения: товар ${productId}, изображение ${imageId}`);

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его редактирование' 
      });
    }

    // Проверяем, что изображение существует и принадлежит товару
    const imageCheck = await query(`
      SELECT id FROM product_images WHERE id = $1 AND product_id = $2
    `, [imageId, productId]);

    if (imageCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Изображение не найдено' 
      });
    }

    // Сбрасываем флаг главного изображения для всех изображений товара
    await query(`
      UPDATE product_images SET is_primary = false WHERE product_id = $1
    `, [productId]);

    // Устанавливаем выбранное изображение как главное
    await query(`
      UPDATE product_images SET is_primary = true WHERE id = $1
    `, [imageId]);

    console.log(`✅ Изображение ${imageId} установлено как главное для товара ${productId}`);

    res.json({
      success: true,
      message: 'Главное изображение успешно обновлено'
    });

  } catch (error) {
    console.error('Ошибка установки главного изображения:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка обновления главного изображения' 
    });
  }
});

// Обновление порядка изображений
router.patch('/:productId/images/order', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;
    const { images } = req.body;

    console.log(`🔢 Обновление порядка изображений для товара ${productId}:`, images);

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его редактирование' 
      });
    }

    if (!images || !Array.isArray(images)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Необходимо передать массив изображений с новым порядком' 
      });
    }

    // Обновляем порядок изображений
    for (const image of images) {
      if (image.id && image.sort_order !== undefined) {
        await query(`
          UPDATE product_images 
          SET sort_order = $1 
          WHERE id = $2 AND product_id = $3
        `, [image.sort_order, image.id, productId]);
      }
    }

    console.log(`✅ Порядок изображений обновлен для товара ${productId}`);

    res.json({
      success: true,
      message: 'Порядок изображений успешно обновлен'
    });

  } catch (error) {
    console.error('Ошибка обновления порядка изображений:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка обновления порядка изображений' 
    });
  }
});

// Замена изображения
router.put('/:productId/images/:imageId', authenticateToken, requireSeller, upload.single('image'), async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;
    const imageId = req.params.imageId;

    console.log(`🔄 Замена изображения: товар ${productId}, изображение ${imageId}`);

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его редактирование' 
      });
    }

    // Проверяем, что изображение существует
    const imageCheck = await query(`
      SELECT id, image_url FROM product_images WHERE id = $1 AND product_id = $2
    `, [imageId, productId]);

    if (imageCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Изображение не найдено' 
      });
    }

    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        error: 'Необходимо загрузить новое изображение' 
      });
    }

    // Удаляем старое изображение с диска
    const oldImage = imageCheck.rows[0];
    const oldImagePath = path.join(__dirname, '../../../', oldImage.image_url);
    if (fs.existsSync(oldImagePath)) {
      fs.unlinkSync(oldImagePath);
      console.log(`🗑️ Старое изображение удалено: ${oldImagePath}`);
    }

    // Обновляем запись в базе данных
    const newImageUrl = `uploads/products/${req.file.filename}`;
    await query(`
      UPDATE product_images 
      SET image_url = $1 
      WHERE id = $2
    `, [newImageUrl, imageId]);

    // Отправляем товар на модерацию при замене изображения
    await query(`
      UPDATE products 
      SET status = 'moderation', updated_at = NOW()
      WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    console.log(`✅ Изображение ${imageId} заменено для товара ${productId}`);

    res.json({
      success: true,
      message: 'Изображение успешно заменено. Товар отправлен на модерацию.'
    });

  } catch (error) {
    console.error('Ошибка замены изображения:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка замены изображения' 
    });
  }
});

// Добавление новых изображений
router.post('/:productId/images', authenticateToken, requireSeller, upload.array('images', 10), async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.productId;

    console.log(`➕ Добавление изображений к товару ${productId}`);

    // Проверяем, что товар принадлежит продавцу
    const ownershipCheck = await query(`
      SELECT id FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Товар не найден или у вас нет прав на его редактирование' 
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Необходимо загрузить хотя бы одно изображение' 
      });
    }

    // Получаем текущий максимальный порядок изображений
    const maxOrderResult = await query(`
      SELECT COALESCE(MAX(sort_order), 0) as max_order 
      FROM product_images 
      WHERE product_id = $1
    `, [productId]);
    
    let currentMaxOrder = parseInt(maxOrderResult.rows[0].max_order) || 0;

    // Проверяем, есть ли уже главное изображение
    const primaryImageCheck = await query(`
      SELECT COUNT(*) as count 
      FROM product_images 
      WHERE product_id = $1 AND is_primary = true
    `, [productId]);
    
    const hasPrimaryImage = parseInt(primaryImageCheck.rows[0].count) > 0;

    // Добавляем новые изображения
    const addedImages = [];
    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const imageUrl = `uploads/products/${file.filename}`;
      const isPrimary = !hasPrimaryImage && i === 0; // Первое изображение главное, если нет главного
      const sortOrder = currentMaxOrder + i + 1;

      const insertResult = await query(`
        INSERT INTO product_images (product_id, image_url, is_primary, sort_order, created_at)
        VALUES ($1, $2, $3, $4, NOW())
        RETURNING id, image_url, is_primary, sort_order
      `, [productId, imageUrl, isPrimary, sortOrder]);

      addedImages.push(insertResult.rows[0]);
      console.log(`📸 Добавлено изображение: ${imageUrl} (order: ${sortOrder}, primary: ${isPrimary})`);
    }

    // Отправляем товар на модерацию при добавлении изображений
    await query(`
      UPDATE products 
      SET status = 'moderation', updated_at = NOW()
      WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    console.log(`✅ Добавлено ${addedImages.length} изображений к товару ${productId}`);

    res.json({
      success: true,
      message: `Добавлено ${addedImages.length} изображений. Товар отправлен на модерацию.`,
      images: addedImages
    });

  } catch (error) {
    console.error('Ошибка добавления изображений:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка добавления изображений' 
    });
  }
});

module.exports = router;
