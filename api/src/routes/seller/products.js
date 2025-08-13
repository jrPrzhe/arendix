const express = require('express');
const router = express.Router();
const { query } = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');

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
      ORDER BY is_primary DESC, created_at ASC
    `, [productId]);

    res.json({
      success: true,
      images: imagesResult.rows
    });

  } catch (error) {
    console.error('Ошибка получения фотографий товара:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка получения фотографий' 
    });
  }
});

// Установка главной фотографии
router.put('/:productId/images/:imageId/primary', authenticateToken, requireSeller, async (req, res) => {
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
      SELECT id FROM product_images WHERE id = $1 AND product_id = $2
    `, [imageId, productId]);

    if (imageCheck.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Фотография не найдена' 
      });
    }

    // Сначала убираем флаг главной фотографии у всех фотографий товара
    await query(`
      UPDATE product_images 
      SET is_primary = false 
      WHERE product_id = $1
    `, [productId]);

    // Устанавливаем выбранную фотографию как главную
    await query(`
      UPDATE product_images 
      SET is_primary = true 
      WHERE id = $1
    `, [imageId]);

    res.json({
      success: true,
      message: 'Главная фотография успешно обновлена'
    });

  } catch (error) {
    console.error('Ошибка установки главной фотографии:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка установки главной фотографии' 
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
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count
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
    console.error('Ошибка получения товаров продавца:', error);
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
router.post('/', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { title, description, price_per_day, category_id, quantity = 1 } = req.body;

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

    // Проверяем, что категория существует
    const categoryCheck = await query('SELECT id FROM categories WHERE id = $1', [category_id]);
    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Указанная категория не существует' 
      });
    }

    // Создаем товар
    const productResult = await query(`
      INSERT INTO products (title, description, price_per_day, category_id, seller_id, status, quantity, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, 'moderation', $6, NOW(), NOW())
      RETURNING id, title, description, price_per_day, category_id, status, quantity, created_at
    `, [title, description, price_per_day, category_id, sellerId, quantity]);

    if (productResult.rows.length === 0) {
      return res.status(500).json({ 
        success: false, 
        error: 'Ошибка создания товара' 
      });
    }

    const newProduct = productResult.rows[0];

    // Получаем название категории
    const categoryResult = await query('SELECT name FROM categories WHERE id = $1', [category_id]);
    const categoryName = categoryResult.rows[0]?.name || 'Неизвестная категория';

    res.status(201).json({
      success: true,
      message: 'Товар успешно создан и отправлен на модерацию',
      product: {
        ...newProduct,
        category_name: categoryName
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
router.put('/:id', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const productId = req.params.id;
    const { title, description, price_per_day, category_id, quantity } = req.body;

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

    // Валидация обязательных полей
    if (!title || !description || !price_per_day || !category_id) {
      return res.status(400).json({ 
        success: false, 
        error: 'Необходимо заполнить все обязательные поля' 
      });
    }

    // Проверяем, что цена положительная
    if (parseFloat(price_per_day) <= 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Цена за день должна быть положительным числом' 
      });
    }

    // Проверяем, что категория существует
    const categoryCheck = await query('SELECT id FROM categories WHERE id = $1', [category_id]);
    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Указанная категория не существует' 
      });
    }

    // Обновляем товар
    const updateResult = await query(`
      UPDATE products 
      SET title = $1, description = $2, price_per_day = $3, category_id = $4, 
          quantity = $5, status = 'moderation', updated_at = NOW()
      WHERE id = $6 AND seller_id = $7
      RETURNING id, title, description, price_per_day, category_id, status, quantity, updated_at
    `, [title, description, price_per_day, category_id, quantity, productId, sellerId]);

    if (updateResult.rows.length === 0) {
      return res.status(500).json({ 
        success: false, 
        error: 'Ошибка обновления товара' 
      });
    }

    const updatedProduct = updateResult.rows[0];

    // Получаем название категории
    const categoryResult = await query('SELECT name FROM categories WHERE id = $1', [category_id]);
    const categoryName = categoryResult.rows[0]?.name || 'Неизвестная категория';

    res.json({
      success: true,
      message: 'Товар успешно обновлен и отправлен на модерацию',
      product: {
        ...updatedProduct,
        category_name: categoryName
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

    // Удаляем товар
    const deleteResult = await query(`
      DELETE FROM products WHERE id = $1 AND seller_id = $2
    `, [productId, sellerId]);

    if (deleteResult.rowCount === 0) {
      return res.status(500).json({ 
        success: false, 
        error: 'Ошибка удаления товара' 
      });
    }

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

module.exports = router;
