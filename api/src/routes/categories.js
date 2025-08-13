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