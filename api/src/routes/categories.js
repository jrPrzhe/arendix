const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// Получение всех категорий
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT id, name, slug, description, icon_url, parent_id, created_at
      FROM categories 
      WHERE is_active = true
      ORDER BY sort_order, name
    `);
    
    res.json({
      success: true,
      categories: result.rows
    });
  } catch (error) {
    console.error('Ошибка получения категорий:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении категорий'
    });
  }
});

// Получение категории по ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(`
      SELECT id, name, description, icon_url, parent_id, created_at
      FROM categories 
      WHERE id = $1 AND is_active = true
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Категория не найдена'
      });
    }
    
    res.json({
      success: true,
      category: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка получения категории:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении категории'
    });
  }
});

// Получение набора габаритов для категории
router.get('/:id/dimensions', async (req, res) => {
  try {
    const { id } = req.params;

    // Проверяем, существует ли категория
    const cat = await query('SELECT id, name, slug FROM categories WHERE id = $1', [id]);
    if (cat.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Категория не найдена' });
    }

    // Пытаемся получить поля габаритов из таблицы category_dimension_fields (если создана)
    try {
      const fieldsResult = await query(`
        SELECT field_key, label, unit, required, sort_order
        FROM category_dimension_fields
        WHERE category_id = $1
        ORDER BY sort_order, label
      `, [id]);

      // Если таблица есть, но для категории нет записей — пробуем дефолтный набор полей по категории
      let fields = fieldsResult.rows;
      if (!fields || fields.length === 0) {
        const { name, slug } = cat.rows[0];
        const key = (slug || name || '').toLowerCase();
        const unit = 'см';
        const make = (field_key, label, required = true, sort_order = 0, unitVal = unit) => ({ field_key, label, required, sort_order, unit: unitVal });
        const byKey = {
          // Свадебная арка
          'свадебная арка': [
            make('height', 'Высота'),
            make('width', 'Ширина'),
            make('depth', 'Глубина'),
            make('base_diameter', 'Диаметр основания', false)
          ],
          // Фотофон / Стена
          'фотофон': [ make('height', 'Высота'), make('width', 'Ширина'), make('thickness', 'Толщина') ],
          'стена': [ make('height', 'Высота'), make('width', 'Ширина'), make('thickness', 'Толщина') ],
          // Стол / Мебель
          'стол': [ make('height', 'Высота'), make('width', 'Ширина'), make('depth', 'Глубина') ],
          'мебель': [ make('height', 'Высота'), make('width', 'Ширина'), make('depth', 'Глубина') ],
          // Освещение
          'освещение': [ make('length', 'Длина'), make('height', 'Высота'), make('power', 'Мощность', false, 0, 'Вт') ],
          'гирлянды': [ make('length', 'Длина'), make('height', 'Высота'), make('power', 'Мощность', false, 0, 'Вт') ],
          'неон': [ make('length', 'Длина'), make('height', 'Высота'), make('power', 'Мощность', false, 0, 'Вт') ],
          // Арка из шаров
          'арка из шаров': [ make('height', 'Высота'), make('diameter', 'Диаметр'), make('depth', 'Глубина') ],
          // Цветы и зелень
          'цветы': [ make('height', 'Высота'), make('diameter', 'Диаметр'), make('width', 'Ширина') ],
          'зелень': [ make('height', 'Высота'), make('diameter', 'Диаметр'), make('width', 'Ширина') ],
          // Аксессуары
          'аксессуары': [ make('height', 'Высота'), make('width', 'Ширина'), make('depth', 'Глубина') ],
          // Детский декор
          'детский декор': [ make('height', 'Высота'), make('diameter', 'Диаметр'), make('width', 'Ширина'), make('depth', 'Глубина') ],
        };

        const keys = Object.keys(byKey);
        const match = keys.find(k => key.includes(k));
        fields = match ? byKey[match] : [];
      }

      return res.json({
        success: true,
        category: { id, name: cat.rows[0].name },
        fields,
        weight_optional: true
      });
    } catch (e) {
      // Таблица еще не создана — возвращаем пустой список полей для обратной совместимости
      return res.json({
        success: true,
        category: { id, name: cat.rows[0].name },
        fields: [],
        weight_optional: true
      });
    }
  } catch (error) {
    console.error('Ошибка получения габаритов категории:', error);
    res.status(500).json({ success: false, error: 'Ошибка при получении габаритов категории' });
  }
});

// Получение подкатегорий
router.get('/:id/subcategories', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(`
      SELECT id, name, description, icon_url, parent_id, created_at
      FROM categories 
      WHERE parent_id = $1 AND is_active = true
      ORDER BY sort_order, name
    `, [id]);
    
    res.json({
      success: true,
      subcategories: result.rows
    });
  } catch (error) {
    console.error('Ошибка получения подкатегорий:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении подкатегорий'
    });
  }
});

module.exports = router; 