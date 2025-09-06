const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// ===== ПУБЛИЧНЫЕ ЭНДПОИНТЫ ДЛЯ ГОРОДОВ =====

// Получить список всех активных городов
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT id, name, region, country
      FROM cities
      WHERE is_active = true
      ORDER BY sort_order ASC, name ASC
    `);

    res.json({
      success: true,
      cities: result.rows
    });
  } catch (error) {
    console.error('Ошибка получения списка городов:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка получения списка городов' 
    });
  }
});

// Поиск городов по названию
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({
        success: true,
        cities: []
      });
    }

    const searchTerm = `%${q.toLowerCase()}%`;
    
    const result = await query(`
      SELECT id, name, region, country
      FROM cities
      WHERE is_active = true 
        AND (LOWER(name) LIKE $1 OR LOWER(region) LIKE $1)
      ORDER BY 
        CASE 
          WHEN LOWER(name) LIKE $2 THEN 1
          ELSE 2
        END,
        sort_order ASC, 
        name ASC
      LIMIT 20
    `, [searchTerm, `${q.toLowerCase()}%`]);

    res.json({
      success: true,
      cities: result.rows
    });
  } catch (error) {
    console.error('Ошибка поиска городов:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка поиска городов' 
    });
  }
});

// Получить город по ID
router.get('/:cityId', async (req, res) => {
  try {
    const { cityId } = req.params;

    const result = await query(`
      SELECT id, name, region, country
      FROM cities
      WHERE id = $1 AND is_active = true
    `, [cityId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Город не найден'
      });
    }

    res.json({
      success: true,
      city: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка получения города:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка получения города' 
    });
  }
});

module.exports = router;
