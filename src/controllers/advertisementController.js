const db = require('../config/database');
const path = require('path');
const fs = require('fs').promises;

// Получить все активные рекламы
const getAdvertisements = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM advertisements WHERE is_active = TRUE ORDER BY sort_order ASC, created_at DESC'
    );
    
    res.json({
      success: true,
      advertisements: rows
    });
  } catch (error) {
    console.error('Ошибка при получении реклам:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении реклам'
    });
  }
};

// Получить все рекламы (для админ панели)
const getAllAdvertisements = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM advertisements ORDER BY sort_order ASC, created_at DESC'
    );
    
    res.json({
      success: true,
      advertisements: rows
    });
  } catch (error) {
    console.error('Ошибка при получении всех реклам:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении реклам'
    });
  }
};

// Создать новую рекламу
const createAdvertisement = async (req, res) => {
  try {
    const { title, description, background, link } = req.body;
    let imageUrl = null;

    // Обработка загруженного изображения
    if (req.file) {
      const uploadDir = path.join(__dirname, '../../uploads/advertisements');
      
      // Создаем директорию, если её нет
      try {
        await fs.access(uploadDir);
      } catch {
        await fs.mkdir(uploadDir, { recursive: true });
      }

      const fileName = `ad-${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(req.file.originalname)}`;
      const filePath = path.join(uploadDir, fileName);
      
      await fs.writeFile(filePath, req.file.buffer);
      imageUrl = `uploads/advertisements/${fileName}`;
    }

    const [result] = await db.execute(
      'INSERT INTO advertisements (title, description, image_url, background, link) VALUES (?, ?, ?, ?, ?)',
      [title, description, imageUrl, background, link]
    );

    res.json({
      success: true,
      message: 'Реклама успешно создана',
      advertisement: {
        id: result.insertId,
        title,
        description,
        image_url: imageUrl,
        background,
        link
      }
    });
  } catch (error) {
    console.error('Ошибка при создании рекламы:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при создании рекламы'
    });
  }
};

// Обновить рекламу
const updateAdvertisement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, background, link } = req.body;
    let imageUrl = null;

    // Получаем текущую рекламу
    const [currentAd] = await db.execute(
      'SELECT image_url FROM advertisements WHERE id = ?',
      [id]
    );

    if (currentAd.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Реклама не найдена'
      });
    }

    // Обработка загруженного изображения
    if (req.file) {
      const uploadDir = path.join(__dirname, '../../uploads/advertisements');
      
      // Создаем директорию, если её нет
      try {
        await fs.access(uploadDir);
      } catch {
        await fs.mkdir(uploadDir, { recursive: true });
      }

      const fileName = `ad-${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(req.file.originalname)}`;
      const filePath = path.join(uploadDir, fileName);
      
      await fs.writeFile(filePath, req.file.buffer);
      imageUrl = `uploads/advertisements/${fileName}`;

      // Удаляем старое изображение, если оно есть
      if (currentAd[0].image_url) {
        try {
          const oldImagePath = path.join(__dirname, '../..', currentAd[0].image_url);
          await fs.unlink(oldImagePath);
        } catch (error) {
          console.log('Старое изображение не найдено для удаления');
        }
      }
    } else {
      imageUrl = currentAd[0].image_url;
    }

    await db.execute(
      'UPDATE advertisements SET title = ?, description = ?, image_url = ?, background = ?, link = ? WHERE id = ?',
      [title, description, imageUrl, background, link, id]
    );

    res.json({
      success: true,
      message: 'Реклама успешно обновлена'
    });
  } catch (error) {
    console.error('Ошибка при обновлении рекламы:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении рекламы'
    });
  }
};

// Удалить рекламу
const deleteAdvertisement = async (req, res) => {
  try {
    const { id } = req.params;

    // Получаем информацию о рекламе для удаления изображения
    const [ad] = await db.execute(
      'SELECT image_url FROM advertisements WHERE id = ?',
      [id]
    );

    if (ad.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Реклама не найдена'
      });
    }

    // Удаляем изображение, если оно есть
    if (ad[0].image_url) {
      try {
        const imagePath = path.join(__dirname, '../..', ad[0].image_url);
        await fs.unlink(imagePath);
      } catch (error) {
        console.log('Изображение не найдено для удаления');
      }
    }

    await db.execute('DELETE FROM advertisements WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Реклама успешно удалена'
    });
  } catch (error) {
    console.error('Ошибка при удалении рекламы:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при удалении рекламы'
    });
  }
};

// Изменить статус рекламы
const toggleAdvertisementStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    await db.execute(
      'UPDATE advertisements SET is_active = ? WHERE id = ?',
      [is_active, id]
    );

    res.json({
      success: true,
      message: 'Статус рекламы изменен'
    });
  } catch (error) {
    console.error('Ошибка при изменении статуса рекламы:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при изменении статуса рекламы'
    });
  }
};

// Изменить порядок реклам
const updateAdvertisementOrder = async (req, res) => {
  try {
    const { advertisements } = req.body;

    for (const ad of advertisements) {
      await db.execute(
        'UPDATE advertisements SET sort_order = ? WHERE id = ?',
        [ad.sort_order, ad.id]
      );
    }

    res.json({
      success: true,
      message: 'Порядок реклам обновлен'
    });
  } catch (error) {
    console.error('Ошибка при обновлении порядка реклам:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении порядка реклам'
    });
  }
};

module.exports = {
  getAdvertisements,
  getAllAdvertisements,
  createAdvertisement,
  updateAdvertisement,
  deleteAdvertisement,
  toggleAdvertisementStatus,
  updateAdvertisementOrder
};
