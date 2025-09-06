const db = require('../config/database');
const path = require('path');
const fs = require('fs').promises;

// Получить все активные рекламы
const getAdvertisements = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM advertisements WHERE is_active = TRUE ORDER BY sort_order ASC, created_at DESC'
    );
    
    res.json({
      success: true,
      advertisements: result.rows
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
    const result = await db.query(
      'SELECT * FROM advertisements ORDER BY sort_order ASC, created_at DESC'
    );
    
    res.json({
      success: true,
      advertisements: result.rows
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
    console.log('🔍 Создание рекламного баннера...');
    console.log('📋 Данные запроса:', { title: req.body.title, description: req.body.description, background: req.body.background, link: req.body.link });
    console.log('📁 Файл изображения:', req.file ? `Да (${req.file.originalname}, ${req.file.size} байт)` : 'Нет');
    
    const { title, description, background, link } = req.body;
    let imageUrl = null;

    // Обработка загруженного изображения
    if (req.file) {
      console.log('🖼️ Обрабатываем загруженное изображение...');
      const uploadDir = path.join(__dirname, '../../uploads/advertisements');
      
      // Создаем директорию, если её нет
      try {
        await fs.access(uploadDir);
        console.log('✅ Папка uploads/advertisements существует');
      } catch {
        console.log('📁 Создаем папку uploads/advertisements...');
        await fs.mkdir(uploadDir, { recursive: true });
        console.log('✅ Папка uploads/advertisements создана');
      }

      const fileName = `ad-${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(req.file.originalname)}`;
      const filePath = path.join(uploadDir, fileName);
      
      console.log(`💾 Сохраняем файл: ${fileName}`);
      await fs.writeFile(filePath, req.file.buffer);
      imageUrl = `uploads/advertisements/${fileName}`;
      console.log(`✅ Файл сохранен: ${imageUrl}`);
    } else {
      console.log('⚠️ Изображение не загружено, imageUrl остается null');
    }

    console.log(`💾 Сохраняем в БД с imageUrl: ${imageUrl}`);
    const result = await db.query(
      'INSERT INTO advertisements (title, description, image_url, background, link) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [title, description, imageUrl, background, link]
    );

    res.json({
      success: true,
      message: 'Реклама успешно создана',
      advertisement: {
        id: result.rows[0].id,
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
    console.log('🔍 Обновление рекламного баннера...');
    console.log('📋 ID баннера:', req.params.id);
    console.log('📋 Данные запроса:', { title: req.body.title, description: req.body.description, background: req.body.background, link: req.body.link });
    console.log('📁 Файл изображения:', req.file ? `Да (${req.file.originalname}, ${req.file.size} байт)` : 'Нет');
    
    const { id } = req.params;
    const { title, description, background, link } = req.body;
    let imageUrl = null;

    // Получаем текущую рекламу
    const currentAd = await db.query(
      'SELECT image_url FROM advertisements WHERE id = $1',
      [id]
    );

    if (currentAd.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Реклама не найдена'
      });
    }

    console.log('📋 Текущий image_url:', currentAd.rows[0].image_url);

    // Обработка загруженного изображения
    if (req.file) {
      console.log('🖼️ Обрабатываем загруженное изображение...');
      const uploadDir = path.join(__dirname, '../../uploads/advertisements');
      
      // Создаем директорию, если её нет
      try {
        await fs.access(uploadDir);
        console.log('✅ Папка uploads/advertisements существует');
      } catch {
        console.log('📁 Создаем папку uploads/advertisements...');
        await fs.mkdir(uploadDir, { recursive: true });
        console.log('✅ Папка uploads/advertisements создана');
      }

      const fileName = `ad-${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(req.file.originalname)}`;
      const filePath = path.join(uploadDir, fileName);
      
      console.log(`💾 Сохраняем файл: ${fileName}`);
      await fs.writeFile(filePath, req.file.buffer);
      imageUrl = `uploads/advertisements/${fileName}`;
      console.log(`✅ Файл сохранен: ${imageUrl}`);

      // Удаляем старое изображение, если оно есть
      if (currentAd.rows[0].image_url) {
        try {
          const oldImagePath = path.join(__dirname, '../..', currentAd.rows[0].image_url);
          await fs.unlink(oldImagePath);
        } catch (error) {
          console.log('Старое изображение не найдено для удаления');
        }
      }
    } else {
      imageUrl = currentAd.rows[0].image_url;
      console.log('📋 Используем существующий image_url:', imageUrl);
    }

    console.log(`💾 Обновляем в БД с imageUrl: ${imageUrl}`);
    await db.query(
      'UPDATE advertisements SET title = $1, description = $2, image_url = $3, background = $4, link = $5 WHERE id = $6',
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
    const ad = await db.query(
      'SELECT image_url FROM advertisements WHERE id = $1',
      [id]
    );

    if (ad.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Реклама не найдена'
      });
    }

    // Удаляем изображение, если оно есть
    if (ad.rows[0].image_url) {
      try {
        const imagePath = path.join(__dirname, '../..', ad.rows[0].image_url);
        await fs.unlink(imagePath);
      } catch (error) {
        console.log('Изображение не найдено для удаления');
      }
    }

    await db.query('DELETE FROM advertisements WHERE id = $1', [id]);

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

    await db.query(
      'UPDATE advertisements SET is_active = $1 WHERE id = $2',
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
      await db.query(
        'UPDATE advertisements SET sort_order = $1 WHERE id = $2',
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
