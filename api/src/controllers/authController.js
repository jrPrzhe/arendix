const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');

// Регистрация пользователя
const register = async (req, res) => {
  try {
    console.log('🔍 Начало регистрации пользователя...');
    const { email, password, first_name, last_name, store_name, phone, role = 'client' } = req.body;
    console.log('📧 Данные для регистрации:', { email, first_name, last_name, store_name, role });

    // Проверка существования пользователя
    console.log('🔍 Проверка существования пользователя...');
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      console.log('❌ Пользователь уже существует:', email);
      return res.status(400).json({ 
        error: 'Пользователь с таким email уже существует' 
      });
    }
    console.log('✅ Пользователь не найден, продолжаем...');

    // Хеширование пароля
    console.log('🔐 Хеширование пароля...');
    const passwordHash = await bcrypt.hash(password, 10);
    console.log('✅ Пароль захеширован');
    
    // Создание пользователя
    console.log('👤 Создание пользователя в БД...');
    const result = await query(`
      INSERT INTO users (email, password_hash, first_name, last_name, store_name, phone, role, email_verified, store_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, email, first_name, last_name, store_name, role, email_verified, store_verified
    `, [email, passwordHash, first_name, last_name, store_name, phone, role, false, false]);

    const user = result.rows[0];
    console.log('✅ Пользователь создан:', user.id);

    // Генерируем токен подтверждения email и сохраняем его пользователю
    const emailVerificationToken = uuidv4();
    try {
      await query(
        `UPDATE users SET email_verification_token = $1 WHERE id = $2`,
        [emailVerificationToken, user.id]
      );
      // Пытаемся обновить статус, если колонка существует
      try {
        await query(`UPDATE users SET status = 'pending_verification' WHERE id = $1`, [user.id]);
      } catch (e) {
        console.log('ℹ️ Колонка status отсутствует, пропускаем установку статуса');
      }
    } catch (e) {
      console.error('❌ Не удалось сохранить токен подтверждения:', e);
      return res.status(500).json({ error: 'Ошибка при создании токена подтверждения' });
    }

    // Отправляем письмо с подтверждением
    try {
      await sendVerificationEmail(user.email, emailVerificationToken);
    } catch (e) {
      console.error('❌ Ошибка отправки письма подтверждения:', e);
      // Не прерываем регистрацию, но сообщаем о проблеме
    }

    res.status(201).json({
      message: 'Пользователь зарегистрирован. Проверьте почту для подтверждения адреса.',
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        store_name: user.store_name,
        role: user.role,
        email_verified: user.email_verified,
        store_verified: user.store_verified
      }
    });

  } catch (error) {
    console.error('❌ Ошибка регистрации:', error);
    console.error('Детали ошибки:', error.message);
    console.error('Стек ошибки:', error.stack);
    res.status(500).json({ 
      error: 'Ошибка при регистрации пользователя' 
    });
  }
};

// Вход пользователя
const login = async (req, res) => {
  try {
    console.log('🔍 Начало процесса входа...');
    const { email, password } = req.body;
    console.log('📧 Данные для входа:', { email, password: password ? '***' : 'отсутствует' });

    // Поиск пользователя
    console.log('🔍 Поиск пользователя в БД...');
    const result = await query(`
      SELECT id, email, password_hash, first_name, last_name, role, email_verified,
             COALESCE(CAST(NULLIF(NULL, NULL) AS TEXT), NULL) as status
      FROM users WHERE email = $1
    `, [email]);
    console.log('📊 Результат поиска:', { found: result.rows.length > 0, email });

    if (result.rows.length === 0) {
      return res.status(401).json({ 
        error: 'Неверный email или пароль' 
      });
    }

    const user = result.rows[0];
    console.log('👤 Данные пользователя:', { 
      id: user.id, 
      email: user.email, 
      role: user.role, 
      status: user.status,
      email_verified: user.email_verified 
    });

    // Блокируем вход до подтверждения email
    if (!user.email_verified) {
      return res.status(403).json({
        error: 'Email не подтверждён. Проверьте почту и перейдите по ссылке.'
      });
    }

    // Проверка пароля
    console.log('🔐 Проверка пароля...');
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    console.log('🔐 Результат проверки пароля:', isValidPassword);
    if (!isValidPassword) {
      console.log('❌ Неверный пароль');
      return res.status(401).json({ 
        error: 'Неверный email или пароль' 
      });
    }
    console.log('✅ Пароль верный');

    // Создание JWT токена
    console.log('🔑 Создание JWT токена...');
    console.log('🔑 JWT_SECRET:', process.env.JWT_SECRET ? 'Установлен' : 'Отсутствует');
    
    if (!process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET не установлен!');
      return res.status(500).json({ 
        error: 'Ошибка конфигурации сервера' 
      });
    }
    
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    console.log('✅ JWT токен создан');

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
    console.error('Детали ошибки:', error.message);
    console.error('Стек ошибки:', error.stack);
    res.status(500).json({ 
      error: 'Ошибка при входе' 
    });
  }
};

// Подтверждение email
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const result = await query(`
      UPDATE users 
      SET email_verified = TRUE,
          email_verification_token = NULL,
          updated_at = NOW()
      WHERE email_verification_token = $1
      RETURNING id, email, first_name, last_name, role
    `, [token]);

    if (result.rows.length === 0) {
      return res.status(400).json({ 
        error: 'Недействительный токен подтверждения' 
      });
    }

    const user = result.rows[0];

    // Пытаемся активировать статус, если колонка существует
    try {
      await query(`UPDATE users SET status = 'active' WHERE id = $1`, [user.id]);
    } catch (e) {
      // no-op
    }

    res.json({
      message: 'Email успешно подтвержден',
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Ошибка подтверждения email:', error);
    res.status(500).json({ 
      error: 'Ошибка при подтверждении email' 
    });
  }
};

// Повторная отправка письма подтверждения
const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email обязателен' });
    }

    const result = await query(`SELECT id, email, email_verified FROM users WHERE email = $1`, [email]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const user = result.rows[0];
    if (user.email_verified) {
      return res.status(400).json({ error: 'Email уже подтверждён' });
    }

    const token = uuidv4();
    await query(`UPDATE users SET email_verification_token = $1, updated_at = NOW() WHERE id = $2`, [token, user.id]);

    try {
      await sendVerificationEmail(user.email, token);
    } catch (e) {
      console.error('Ошибка отправки письма подтверждения:', e);
      return res.status(500).json({ error: 'Не удалось отправить письмо подтверждения' });
    }

    res.json({ message: 'Письмо с подтверждением отправлено повторно' });
  } catch (error) {
    console.error('Ошибка повторной отправки подтверждения:', error);
    res.status(500).json({ error: 'Ошибка при повторной отправке подтверждения' });
  }
};

// Запрос сброса пароля
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const result = await query('SELECT id, email FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Пользователь с таким email не найден' 
      });
    }

    const user = result.rows[0];
    const resetToken = uuidv4();
    const resetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 часа

    await query(`
      UPDATE users 
      SET password_reset_token = $1, password_reset_expires = $2
      WHERE id = $3
    `, [resetToken, resetExpires, user.id]);

    // Отправка email для сброса пароля
    try {
      await sendPasswordResetEmail(user.email, resetToken);
    } catch (emailError) {
      console.error('Ошибка отправки email:', emailError);
      return res.status(500).json({ 
        error: 'Ошибка отправки email для сброса пароля' 
      });
    }

    res.json({ 
      message: 'Инструкции по сбросу пароля отправлены на email' 
    });

  } catch (error) {
    console.error('Ошибка запроса сброса пароля:', error);
    res.status(500).json({ 
      error: 'Ошибка при запросе сброса пароля' 
    });
  }
};

// Сброс пароля
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const result = await query(`
      SELECT id FROM users 
      WHERE password_reset_token = $1 AND password_reset_expires > NOW()
    `, [token]);

    if (result.rows.length === 0) {
      return res.status(400).json({ 
        error: 'Недействительный или истекший токен сброса пароля' 
      });
    }

    const user = result.rows[0];
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await query(`
      UPDATE users 
      SET password_hash = $1, password_reset_token = NULL, password_reset_expires = NULL
      WHERE id = $2
    `, [passwordHash, user.id]);

    res.json({ 
      message: 'Пароль успешно изменен' 
    });

  } catch (error) {
    console.error('Ошибка сброса пароля:', error);
    res.status(500).json({ 
      error: 'Ошибка при сбросе пароля' 
    });
  }
};

// Получение текущего пользователя
const getMe = async (req, res) => {
  try {
    const result = await query(`
      SELECT id, email, first_name, last_name, phone, role, avatar_url, 
             email_verified, rating, total_reviews, created_at
      FROM users WHERE id = $1
    `, [req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Пользователь не найден' 
      });
    }

    res.json({
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    res.status(500).json({ 
      error: 'Ошибка при получении профиля' 
    });
  }
};

// Выход пользователя
const logout = async (req, res) => {
  try {
    console.log('🔍 Выход пользователя...');
    console.log('👤 ID пользователя из токена:', req.user.id);

    // Обновляем время последнего выхода (опционально)
    await query(`
      UPDATE users 
      SET last_logout_at = NOW()
      WHERE id = $1
    `, [req.user.id]);

    console.log('✅ Выход выполнен успешно');

    res.json({
      message: 'Выход выполнен успешно'
    });

  } catch (error) {
    console.error('❌ Ошибка выхода:', error);
    res.status(500).json({ 
      error: 'Ошибка при выходе из системы' 
    });
  }
};

module.exports = {
  register,
  login,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  getMe,
  logout
}; 