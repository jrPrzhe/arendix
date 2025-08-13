const express = require('express');
const { query } = require('./src/config/database');
require('dotenv').config();

const app = express();
app.use(express.json());

// Тестовый маршрут для проверки БД
app.post('/test-db', async (req, res) => {
  try {
    console.log('🔍 Тестирование подключения к БД...');
    
    const result = await query('SELECT NOW() as time');
    console.log('✅ БД доступна:', result.rows[0].time);
    
    res.json({ 
      success: true, 
      message: 'База данных доступна',
      time: result.rows[0].time
    });
  } catch (error) {
    console.error('❌ Ошибка БД:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Тестовый маршрут для создания пользователя
app.post('/test-create-user', async (req, res) => {
  try {
    console.log('🔍 Тестирование создания пользователя...');
    const { email, password, first_name, last_name, phone, role } = req.body;
    
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 10);
    
    const result = await query(`
      INSERT INTO users (email, password_hash, first_name, last_name, phone, role, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, email, first_name, last_name, role
    `, [email, passwordHash, first_name, last_name, phone, role, false]);

    console.log('✅ Пользователь создан:', result.rows[0]);
    
    res.json({ 
      success: true, 
      user: result.rows[0]
    });
  } catch (error) {
    console.error('❌ Ошибка создания пользователя:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

const PORT = 3002;
app.listen(PORT, () => {
  console.log(`🧪 Тестовый сервер запущен на порту ${PORT}`);
}); 