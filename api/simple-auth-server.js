const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('./src/config/database');
require('dotenv').config();

const app = express();
app.use(express.json());

// Простая регистрация без валидации
app.post('/api/auth/register', async (req, res) => {
  try {
    console.log('🔍 Простая регистрация...');
    const { email, password, first_name, last_name, phone, role = 'client' } = req.body;
    console.log('📧 Данные:', { email, first_name, last_name, role });

    // Проверка существования пользователя
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Пользователь уже существует' });
    }

    // Создание пользователя
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(`
      INSERT INTO users (email, password_hash, first_name, last_name, phone, role, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, email, first_name, last_name, role, email_verified
    `, [email, passwordHash, first_name, last_name, phone, role, false]);

    const user = result.rows[0];
    console.log('✅ Пользователь создан:', user.id);

    res.status(201).json({
      message: 'Пользователь успешно зарегистрирован',
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        email_verified: user.email_verified
      }
    });

  } catch (error) {
    console.error('❌ Ошибка регистрации:', error);
    res.status(500).json({ error: 'Ошибка при регистрации пользователя' });
  }
});

// Простой вход без валидации
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('🔍 Простой вход...');
    const { email, password } = req.body;

    // Поиск пользователя
    const result = await query(`
      SELECT id, email, password_hash, first_name, last_name, role, email_verified
      FROM users WHERE email = $1
    `, [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const user = result.rows[0];

    // Проверка пароля
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    // Создание JWT токена
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    console.log('✅ Вход успешен:', user.email);

    res.json({
      message: 'Успешный вход',
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        email_verified: user.email_verified
      }
    });

  } catch (error) {
    console.error('❌ Ошибка входа:', error);
    res.status(500).json({ error: 'Ошибка при входе' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = 3003;
app.listen(PORT, () => {
  console.log(`🚀 Простой сервер аутентификации запущен на порту ${PORT}`);
}); 