const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('./src/config/database');
require('dotenv').config();

async function testController() {
  try {
    console.log('🧪 Тестирование контроллера аутентификации...\n');

    const email = `test${Date.now()}@test.com`;
    const password = '123456';
    const first_name = 'Test';
    const last_name = 'User';
    const phone = '+1234567890';
    const role = 'client';

    console.log('📧 Email:', email);

    // 1. Проверка существования пользователя
    console.log('\n1. Проверка существования пользователя...');
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    console.log('Существующих пользователей:', existingUser.rows.length);

    // 2. Хеширование пароля
    console.log('\n2. Хеширование пароля...');
    const passwordHash = await bcrypt.hash(password, 10);
    console.log('Пароль захеширован');

    // 3. Создание пользователя
    console.log('\n3. Создание пользователя...');
    const result = await query(`
      INSERT INTO users (email, password_hash, first_name, last_name, phone, role, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, email, first_name, last_name, role, email_verified
    `, [email, passwordHash, first_name, last_name, phone, role, false]);

    const user = result.rows[0];
    console.log('✅ Пользователь создан:', user);

    // 4. Тест входа
    console.log('\n4. Тест входа...');
    const loginResult = await query(`
      SELECT id, email, password_hash, first_name, last_name, role, email_verified
      FROM users WHERE email = $1
    `, [email]);

    if (loginResult.rows.length === 0) {
      throw new Error('Пользователь не найден');
    }

    const loginUser = loginResult.rows[0];
    console.log('Пользователь найден:', loginUser.email);

    // 5. Проверка пароля
    console.log('\n5. Проверка пароля...');
    const isValidPassword = await bcrypt.compare(password, loginUser.password_hash);
    console.log('Пароль верный:', isValidPassword);

    if (!isValidPassword) {
      throw new Error('Неверный пароль');
    }

    // 6. Создание JWT токена
    console.log('\n6. Создание JWT токена...');
    const token = jwt.sign(
      { userId: loginUser.id, email: loginUser.email, role: loginUser.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    console.log('✅ Токен создан:', token.substring(0, 50) + '...');

    // 7. Очистка
    console.log('\n7. Очистка...');
    await query('DELETE FROM users WHERE email = $1', [email]);
    console.log('✅ Тестовый пользователь удален');

    console.log('\n✅ Все тесты пройдены успешно!');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.error('Детали:', error);
  }
}

testController(); 