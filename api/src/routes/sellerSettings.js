const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const requireSeller = requireRole(['seller']);
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Настройка multer для загрузки изображений
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'E:\\arenda\\api\\uploads\\banners';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'banner-' + req.user.id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Только изображения разрешены'), false);
    }
  }
});

// ===== КАТЕГОРИИ =====

// Получить настройки категорий продавца
router.get('/categories', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;

    // Получаем все категории с настройками продавца
    const result = await query(`
      SELECT 
        c.id,
        c.name,
        COALESCE(scs.is_visible, true) as is_visible,
        COALESCE(scs.display_order, 0) as display_order,
        (SELECT COUNT(*) FROM products WHERE category_id = c.id AND seller_id = $1 AND status = 'active') as products_count
      FROM categories c
      LEFT JOIN seller_category_settings scs ON c.id = scs.category_id AND scs.seller_id = $1
      ORDER BY COALESCE(scs.display_order, 0), c.name
    `, [sellerId]);

    res.json({
      success: true,
      categories: result.rows
    });
  } catch (error) {
    console.error('Ошибка получения настроек категорий:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения настроек категорий' });
  }
});

// Обновить настройки категорий продавца
router.put('/categories', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { categories } = req.body;

    if (!Array.isArray(categories)) {
      return res.status(400).json({ success: false, error: 'Неверный формат данных' });
    }

    // Используем UPSERT для обновления существующих настроек
    for (let i = 0; i < categories.length; i++) {
      const category = categories[i];
      await query(`
        INSERT INTO seller_category_settings (seller_id, category_id, is_visible, display_order)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (seller_id, category_id) 
        DO UPDATE SET 
          is_visible = EXCLUDED.is_visible,
          display_order = EXCLUDED.display_order,
          updated_at = CURRENT_TIMESTAMP
      `, [sellerId, category.id, category.is_visible, i]);
    }

    res.json({
      success: true,
      message: 'Настройки категорий обновлены'
    });
  } catch (error) {
    console.error('Ошибка обновления настроек категорий:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления настроек категорий' });
  }
});

// ===== РАСПИСАНИЕ =====

// Получить расписание работы продавца
router.get('/schedule', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;

    const result = await query(`
      SELECT day_of_week, is_working_day, open_time, close_time
      FROM seller_schedule
      WHERE seller_id = $1
      ORDER BY day_of_week
    `, [sellerId]);

    // Создаем полное расписание на неделю
    const schedule = [];
    for (let i = 0; i < 7; i++) {
      const daySchedule = result.rows.find(row => row.day_of_week === i);
      schedule.push({
        day_of_week: i,
        day_name: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][i],
        is_working_day: daySchedule ? daySchedule.is_working_day : true,
        open_time: daySchedule ? daySchedule.open_time : '09:00',
        close_time: daySchedule ? daySchedule.close_time : '18:00'
      });
    }

    res.json({
      success: true,
      schedule: schedule
    });
  } catch (error) {
    console.error('Ошибка получения расписания:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения расписания' });
  }
});

// Обновить расписание работы продавца
router.put('/schedule', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { schedule } = req.body;

    if (!Array.isArray(schedule)) {
      return res.status(400).json({ success: false, error: 'Неверный формат данных' });
    }

    // Удаляем старое расписание
    await query('DELETE FROM seller_schedule WHERE seller_id = $1', [sellerId]);

    // Добавляем новое расписание
    for (const day of schedule) {
      await query(`
        INSERT INTO seller_schedule (seller_id, day_of_week, is_working_day, open_time, close_time)
        VALUES ($1, $2, $3, $4, $5)
      `, [sellerId, day.day_of_week, day.is_working_day, day.open_time, day.close_time]);
    }

    res.json({
      success: true,
      message: 'Расписание обновлено'
    });
  } catch (error) {
    console.error('Ошибка обновления расписания:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления расписания' });
  }
});

// ===== БАННЕР =====

// Получить баннер продавца
router.get('/banner', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;

    const result = await query(`
      SELECT banner_image_url, banner_title, banner_subtitle, banner_button_text, banner_button_url, is_active
      FROM seller_banners
      WHERE seller_id = $1 AND is_active = true
      ORDER BY created_at DESC
      LIMIT 1
    `, [sellerId]);

    res.json({
      success: true,
      banner: result.rows[0] || null
    });
  } catch (error) {
    console.error('Ошибка получения баннера:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения баннера' });
  }
});

// Загрузить изображение баннера
router.post('/banner/upload', authenticateToken, requireSeller, upload.single('banner'), async (req, res) => {
  try {
    const sellerId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Файл не загружен' });
    }

    const bannerImageUrl = `uploads/banners/${req.file.filename}`;

    // Деактивируем старые баннеры
    await query('UPDATE seller_banners SET is_active = false WHERE seller_id = $1', [sellerId]);

    // Создаем новый баннер
    await query(`
      INSERT INTO seller_banners (seller_id, banner_image_url, is_active)
      VALUES ($1, $2, true)
    `, [sellerId, bannerImageUrl]);

    res.json({
      success: true,
      banner_image_url: bannerImageUrl,
      message: 'Баннер загружен'
    });
  } catch (error) {
    console.error('Ошибка загрузки баннера:', error);
    res.status(500).json({ success: false, error: 'Ошибка загрузки баннера' });
  }
});

// Обновить текст баннера
router.put('/banner/text', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { banner_title, banner_subtitle, banner_button_text, banner_button_url } = req.body;

    // Получаем активный баннер
    const result = await query(`
      SELECT id FROM seller_banners 
      WHERE seller_id = $1 AND is_active = true 
      ORDER BY created_at DESC 
      LIMIT 1
    `, [sellerId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Активный баннер не найден' });
    }

    const bannerId = result.rows[0].id;

    // Обновляем текст баннера
    await query(`
      UPDATE seller_banners 
      SET banner_title = $1, banner_subtitle = $2, banner_button_text = $3, banner_button_url = $4
      WHERE id = $5
    `, [banner_title, banner_subtitle, banner_button_text, banner_button_url, bannerId]);

    res.json({
      success: true,
      message: 'Текст баннера обновлен'
    });
  } catch (error) {
    console.error('Ошибка обновления текста баннера:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления текста баннера' });
  }
});

// ===== ГЕОЛОКАЦИЯ =====

// Обновить геолокацию продавца
router.put('/location', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { lat, lng, address } = req.body;

    if (!lat || !lng || !address) {
      return res.status(400).json({ 
        success: false, 
        error: 'Необходимо указать координаты и адрес' 
      });
    }

    // Обновляем геолокацию продавца
    await query(`
      UPDATE users 
      SET location_lat = $1, location_lng = $2, location_address = $3
      WHERE id = $4 AND role = 'seller'
    `, [lat, lng, address, sellerId]);

    res.json({
      success: true,
      message: 'Геолокация обновлена'
    });
  } catch (error) {
    console.error('Ошибка обновления геолокации:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления геолокации' });
  }
});

// Получить геолокацию продавца
router.get('/location', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;

    const result = await query(`
      SELECT location_lat, location_lng, location_address
      FROM users
      WHERE id = $1 AND role = 'seller'
    `, [sellerId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    const location = result.rows[0];

    res.json({
      success: true,
      location: {
        lat: location.location_lat,
        lng: location.location_lng,
        address: location.location_address
      }
    });
  } catch (error) {
    console.error('Ошибка получения геолокации:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения геолокации' });
  }
});

// ===== АДРЕСА ПРОДАВЦА =====

// Получить адреса продавца
router.get('/addresses', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;

    const result = await query(`
      SELECT id, name, address, lat, lng, is_active, display_order
      FROM seller_addresses
      WHERE seller_id = $1
      ORDER BY display_order, name
    `, [sellerId]);

    res.json({
      success: true,
      addresses: result.rows
    });
  } catch (error) {
    console.error('Ошибка получения адресов:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения адресов' });
  }
});

// Добавить новый адрес продавца
router.post('/addresses', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { name, address, lat, lng } = req.body;

    if (!name || !address) {
      return res.status(400).json({ success: false, error: 'Необходимо указать название и адрес' });
    }

    // Валидация координат
    let validatedLat = null;
    let validatedLng = null;

    if (lat !== undefined && lat !== null && lat !== '') {
      const latNum = parseFloat(lat);
      if (isNaN(latNum) || latNum < -90 || latNum > 90) {
        return res.status(400).json({ success: false, error: 'Широта должна быть числом от -90 до 90' });
      }
      validatedLat = latNum.toFixed(8);
    }

    if (lng !== undefined && lng !== null && lng !== '') {
      const lngNum = parseFloat(lng);
      if (isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
        return res.status(400).json({ success: false, error: 'Долгота должна быть числом от -180 до 180' });
      }
      validatedLng = lngNum.toFixed(8);
    }

    // Получаем максимальный порядок для нового адреса
    const maxOrderResult = await query(`
      SELECT COALESCE(MAX(display_order), -1) as max_order
      FROM seller_addresses
      WHERE seller_id = $1
    `, [sellerId]);

    const newOrder = maxOrderResult.rows[0].max_order + 1;

    const result = await query(`
      INSERT INTO seller_addresses (seller_id, name, address, lat, lng, display_order)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, address, lat, lng, is_active, display_order
    `, [sellerId, name, address, validatedLat, validatedLng, newOrder]);

    res.json({
      success: true,
      address: result.rows[0],
      message: 'Адрес добавлен'
    });
  } catch (error) {
    console.error('Ошибка добавления адреса:', error);
    res.status(500).json({ success: false, error: 'Ошибка добавления адреса' });
  }
});

// Изменить порядок адресов (ВАЖНО: должен быть ПЕРЕД /addresses/:addressId)
router.put('/addresses/reorder', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { addressIds } = req.body;

    console.log('🔄 Запрос на изменение порядка адресов');
    console.log('👤 Seller ID:', sellerId);
    console.log('📊 Address IDs:', addressIds);
    console.log('📋 Request body:', req.body);

    if (!Array.isArray(addressIds)) {
      console.log('❌ Неверный формат данных - не массив');
      return res.status(400).json({ success: false, error: 'Неверный формат данных' });
    }

    if (addressIds.length === 0) {
      console.log('❌ Пустой массив адресов');
      return res.status(400).json({ success: false, error: 'Список адресов не может быть пустым' });
    }

    // Проверяем, что все адреса принадлежат продавцу
    const existingAddresses = await query(`
      SELECT id FROM seller_addresses 
      WHERE seller_id = $1 AND id = ANY($2)
    `, [sellerId, addressIds]);

    if (existingAddresses.rows.length !== addressIds.length) {
      console.log('❌ Некоторые адреса не принадлежат продавцу');
      return res.status(400).json({ success: false, error: 'Некоторые адреса не найдены' });
    }

    // Обновляем порядок адресов
    for (let i = 0; i < addressIds.length; i++) {
      console.log(`📝 Обновляем адрес ${addressIds[i]} -> display_order: ${i}`);
      await query(`
        UPDATE seller_addresses
        SET display_order = $1
        WHERE id = $2 AND seller_id = $3
      `, [i, addressIds[i], sellerId]);
    }

    console.log('✅ Порядок адресов успешно обновлен');

    res.json({
      success: true,
      message: 'Порядок адресов обновлен'
    });
  } catch (error) {
    console.error('❌ Ошибка изменения порядка адресов:', error);
    res.status(500).json({ success: false, error: 'Ошибка изменения порядка адресов' });
  }
});

// Обновить адрес продавца
router.put('/addresses/:addressId', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { addressId } = req.params;
    const { name, address, lat, lng, is_active } = req.body;

    if (!name || !address) {
      return res.status(400).json({ success: false, error: 'Необходимо указать название и адрес' });
    }

    // Валидация координат
    let validatedLat = null;
    let validatedLng = null;

    if (lat !== undefined && lat !== null && lat !== '') {
      const latNum = parseFloat(lat);
      if (isNaN(latNum) || latNum < -90 || latNum > 90) {
        return res.status(400).json({ success: false, error: 'Широта должна быть числом от -90 до 90' });
      }
      validatedLat = latNum.toFixed(8);
    }

    if (lng !== undefined && lng !== null && lng !== '') {
      const lngNum = parseFloat(lng);
      if (isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
        return res.status(400).json({ success: false, error: 'Долгота должна быть числом от -180 до 180' });
      }
      validatedLng = lngNum.toFixed(8);
    }

    const result = await query(`
      UPDATE seller_addresses
      SET name = $1, address = $2, lat = $3, lng = $4, is_active = $5
      WHERE id = $6 AND seller_id = $7
      RETURNING id, name, address, lat, lng, is_active, display_order
    `, [name, address, validatedLat, validatedLng, is_active !== false, addressId, sellerId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Адрес не найден' });
    }

    res.json({
      success: true,
      address: result.rows[0],
      message: 'Адрес обновлен'
    });
  } catch (error) {
    console.error('Ошибка обновления адреса:', error);
    res.status(500).json({ success: false, error: 'Ошибка обновления адреса' });
  }
});

// Удалить адрес продавца
router.delete('/addresses/:addressId', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { addressId } = req.params;

    // Проверяем, используется ли адрес в товарах
    const usageCheck = await query(`
      SELECT COUNT(*) as usage_count
      FROM product_addresses
      WHERE address_id = $1
    `, [addressId]);

    if (usageCheck.rows[0].usage_count > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Нельзя удалить адрес, который используется в товарах' 
      });
    }

    const result = await query(`
      DELETE FROM seller_addresses
      WHERE id = $1 AND seller_id = $2
      RETURNING id
    `, [addressId, sellerId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Адрес не найден' });
    }

    res.json({
      success: true,
      message: 'Адрес удален'
    });
  } catch (error) {
    console.error('Ошибка удаления адреса:', error);
    res.status(500).json({ success: false, error: 'Ошибка удаления адреса' });
  }
});

// ===== СТАТУС ЗАПОЛНЕНИЯ ПРОФИЛЯ =====

// Получить статус заполнения профиля продавца
router.get('/profile-completion', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;

    console.log('📊 Получение статуса заполнения профиля для продавца:', sellerId);

    // Получаем основную информацию продавца
    const userResult = await query(`
      SELECT 
        first_name,
        last_name,
        email,
        phone,
        store_name,
        store_verified,
        created_at
      FROM users 
      WHERE id = $1 AND role = 'seller'
    `, [sellerId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    const sellerData = userResult.rows[0];

    // Получаем город магазина
    const cityResult = await query(`
      SELECT 
        sss.city_id,
        c.name as city_name,
        c.region as city_region
      FROM seller_store_settings sss
      LEFT JOIN cities c ON sss.city_id = c.id
      WHERE sss.seller_id = $1
    `, [sellerId]);

    const cityData = cityResult.rows[0] || {};

    // Получаем адреса складов
    const addressesResult = await query(`
      SELECT id, name, address, lat, lng, is_active, display_order
      FROM seller_addresses
      WHERE seller_id = $1
      ORDER BY display_order, name
    `, [sellerId]);

    // Получаем расписание работы
    const scheduleResult = await query(`
      SELECT day_of_week, is_working_day, open_time, close_time
      FROM seller_schedule
      WHERE seller_id = $1
      ORDER BY day_of_week
    `, [sellerId]);

    // Получаем категории (используем временную заглушку)
    const categoriesResult = { rows: [] };

    // Получаем баннер
    const bannerResult = await query(`
      SELECT banner_image_url, is_active
      FROM seller_banners
      WHERE seller_id = $1 AND is_active = true
      ORDER BY created_at DESC
      LIMIT 1
    `, [sellerId]);

    // Формируем объект с данными профиля
    const profileData = {
      // Основная информация
      store_name: sellerData.store_name,
      description: '', // Поле отсутствует в БД
      phone: sellerData.phone,
      email: sellerData.email,
      first_name: sellerData.first_name,
      last_name: sellerData.last_name,
      is_verified: sellerData.store_verified,
      
      // Город
      selectedCity: cityData.city_id ? {
        id: cityData.city_id,
        name: cityData.city_name,
        region: cityData.city_region
      } : null,
      
      // Адреса
      addresses: addressesResult.rows,
      
      // Расписание
      schedule: scheduleResult.rows,
      
      // Категории
      categories: categoriesResult.rows,
      
      // Баннер
      banner: bannerResult.rows[0] ? {
        image_url: bannerResult.rows[0].banner_image_url
      } : {}
    };

    // Логика расчета заполненности секций
    const calculateSectionCompletion = (section, data) => {
      const { requiredFields, optionalFields = [] } = section;
      const allFields = [...requiredFields, ...optionalFields];
      
      if (allFields.length === 0) return 100;

      let completedCount = 0;
      let totalWeight = 0;

      // Обязательные поля имеют больший вес
      requiredFields.forEach(field => {
        totalWeight += 2;
        if (isFieldComplete(field, data)) {
          completedCount += 2;
        }
      });

      // Опциональные поля имеют меньший вес
      optionalFields.forEach(field => {
        totalWeight += 1;
        if (isFieldComplete(field, data)) {
          completedCount += 1;
        }
      });

      return totalWeight > 0 ? Math.round((completedCount / totalWeight) * 100) : 0;
    };

    const isFieldComplete = (field, data) => {
      switch (field) {
        case 'store_name':
          return data.store_name && data.store_name.trim().length > 0;
          
        case 'first_name':
          return data.first_name && data.first_name.trim().length > 0;
          
        case 'last_name':
          return data.last_name && data.last_name.trim().length > 0;
          
        case 'phone':
          return data.phone && data.phone.trim().length > 0;
          
        case 'email':
          return data.email && data.email.includes('@');
          
        case 'city':
          return data.selectedCity && data.selectedCity.id;
          
        case 'addresses':
          return data.addresses && Array.isArray(data.addresses) && data.addresses.length > 0;
          
        case 'schedule_exists':
          // Если есть любое расписание (хоть какое), то 100%
          return data.schedule && Array.isArray(data.schedule) && data.schedule.length > 0;
          
        case 'banner_image':
          // Если загружен баннер, то 100%
          return data.banner && data.banner.image_url && data.banner.image_url.trim().length > 0;
          
        default:
          return false;
      }
    };

    // Определяем секции для проверки
    const sections = [
      {
        id: 'general',
        title: 'Основная информация',
        requiredFields: ['store_name', 'phone', 'email'],
        optionalFields: ['first_name', 'last_name'],
        weight: 25,
      },
      {
        id: 'addresses',
        title: 'Город магазина',
        requiredFields: ['city'],
        optionalFields: [],
        weight: 20,
      },
      {
        id: 'location',
        title: 'Адреса складов',
        requiredFields: ['addresses'],
        optionalFields: [],
        weight: 25,
      },
      {
        id: 'schedule',
        title: 'Расписание работы',
        requiredFields: ['schedule_exists'],
        optionalFields: [],
        weight: 15,
      },
      // Убираем секцию 'categories' как запрошено
      {
        id: 'banner',
        title: 'Оформление магазина',
        requiredFields: ['banner_image'],
        optionalFields: [],
        weight: 15,
      },
    ];

    // Рассчитываем заполненность каждой секции
    const sectionsCompletion = sections.map(section => {
      const completion = calculateSectionCompletion(section, profileData);
      return {
        ...section,
        completion,
        status: completion >= 80 ? 'complete' : completion >= 40 ? 'partial' : 'incomplete',
      };
    });

    // Общий прогресс
    const totalProgress = Math.round(
      sectionsCompletion.reduce((sum, section) => sum + (section.completion * section.weight / 100), 0)
    );

    console.log('📈 Рассчитанный прогресс заполнения:', totalProgress);

    res.json({
      success: true,
      profileData,
      completion: {
        totalProgress,
        sections: sectionsCompletion,
        isComplete: totalProgress >= 90,
        nextSteps: sectionsCompletion
          .filter(s => s.completion < 80)
          .sort((a, b) => b.weight - a.weight)
          .slice(0, 3)
          .map(s => ({
            sectionId: s.id,
            title: s.title,
            completion: s.completion
          }))
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения статуса заполнения профиля:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения статуса заполнения профиля' });
  }
});

// ===== ГОРОД МАГАЗИНА =====

// Получить текущий город магазина
router.get('/store-city', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;

    const result = await query(`
      SELECT 
        sss.city_id,
        c.name as city_name,
        c.region as city_region
      FROM seller_store_settings sss
      LEFT JOIN cities c ON sss.city_id = c.id
      WHERE sss.seller_id = $1
    `, [sellerId]);

    const cityData = result.rows[0] || {};

    res.json({
      success: true,
      city: cityData.city_id ? {
        id: cityData.city_id,
        name: cityData.city_name,
        region: cityData.city_region
      } : null
    });
  } catch (error) {
    console.error('Ошибка получения города магазина:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения города магазина' });
  }
});

// Установить город магазина
router.put('/store-city', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { cityId } = req.body;

    if (!cityId) {
      return res.status(400).json({ success: false, error: 'Необходимо указать город' });
    }

    // Проверяем, существует ли город
    const cityCheck = await query(`
      SELECT id, name, region FROM cities WHERE id = $1 AND is_active = true
    `, [cityId]);

    if (cityCheck.rows.length === 0) {
      return res.status(400).json({ success: false, error: 'Выбранный город не найден' });
    }

    // Проверяем, есть ли уже запись настроек магазина
    const existingSettings = await query(`
      SELECT id FROM seller_store_settings WHERE seller_id = $1
    `, [sellerId]);

    if (existingSettings.rows.length > 0) {
      // Обновляем существующую запись
      await query(`
        UPDATE seller_store_settings 
        SET city_id = $1, updated_at = NOW()
        WHERE seller_id = $2
      `, [cityId, sellerId]);
    } else {
      // Создаем новую запись
      await query(`
        INSERT INTO seller_store_settings (seller_id, city_id)
        VALUES ($1, $2)
      `, [sellerId, cityId]);
    }

    const city = cityCheck.rows[0];

    res.json({
      success: true,
      message: 'Город магазина установлен',
      city: {
        id: city.id,
        name: city.name,
        region: city.region
      }
    });
  } catch (error) {
    console.error('Ошибка установки города магазина:', error);
    res.status(500).json({ success: false, error: 'Ошибка установки города магазина' });
  }
});

// ===== ПУБЛИЧНЫЕ ЭНДПОИНТЫ =====

// Получить публичные настройки магазина (для отображения на странице магазина)
router.get('/:sellerId/public', async (req, res) => {
  try {
    const { sellerId } = req.params;

    // Проверяем, что продавец существует
    const sellerCheck = await query(
      `SELECT id, location_lat, location_lng, location_address 
       FROM users 
       WHERE id = $1 AND role = 'seller'`,
      [sellerId]
    );

    if (sellerCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Продавец не найден' });
    }

    // Получаем видимые категории с порядком
    const categoriesResult = await query(`
      SELECT 
        c.id,
        c.name,
        scs.display_order
      FROM categories c
      INNER JOIN seller_category_settings scs ON c.id = scs.category_id
      WHERE scs.seller_id = $1 AND scs.is_visible = true
      ORDER BY scs.display_order, c.name
    `, [sellerId]);

    // Получаем расписание
    const scheduleResult = await query(`
      SELECT day_of_week, is_working_day, open_time, close_time
      FROM seller_schedule
      WHERE seller_id = $1
      ORDER BY day_of_week
    `, [sellerId]);

    // Получаем активный баннер
    const bannerResult = await query(`
      SELECT banner_image_url, banner_title, banner_subtitle, banner_button_text, banner_button_url
      FROM seller_banners
      WHERE seller_id = $1 AND is_active = true
      ORDER BY created_at DESC
      LIMIT 1
    `, [sellerId]);

    // Геолокация из профиля продавца
    const locationRow = sellerCheck.rows[0] || {};
    const location = {
      lat: locationRow.location_lat || null,
      lng: locationRow.location_lng || null,
      address: locationRow.location_address || null,
    };

    // Адреса для выдачи/доставки (публичные)
    let addresses = [];
    try {
      const addressesResult = await query(`
        SELECT id, name, address, lat, lng, is_active, display_order
        FROM seller_addresses
        WHERE seller_id = $1
        ORDER BY display_order, name
      `, [sellerId]);
      addresses = addressesResult.rows || [];
    } catch (err) {
      console.log('⚠️ Ошибка получения адресов для публичных настроек:', err.message);
    }

    res.json({
      success: true,
      categories: categoriesResult.rows,
      schedule: scheduleResult.rows,
      banner: bannerResult.rows[0] || null,
      location,
      addresses,
    });
  } catch (error) {
    console.error('Ошибка получения публичных настроек:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения настроек магазина' });
  }
});

module.exports = router; 