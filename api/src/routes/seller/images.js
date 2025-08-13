const express = require('express');
const router = express.Router();
const { query } = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');

const requireSeller = requireRole(['seller']);

// Получение фотографий товара
router.get('/:productId', authenticateToken, requireSeller, async (req, res) => {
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
router.put('/:productId/:imageId/main', authenticateToken, requireSeller, async (req, res) => {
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
router.delete('/:productId/:imageId', authenticateToken, requireSeller, async (req, res) => {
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

module.exports = router;
