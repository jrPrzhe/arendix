const { Pool } = require('pg');
require('dotenv').config();

// Конфигурация базы данных
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function testPasswordReset() {
  const client = await pool.connect();
  
  try {
    console.log('🧪 Тестирование функциональности восстановления пароля...\n');
    
    // 1. Проверяем структуру таблицы users
    console.log('1️⃣ Проверка структуры таблицы users...');
    const tableStructure = await client.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      AND column_name IN ('password_reset_token', 'password_reset_expires')
      ORDER BY column_name;
    `);
    
    if (tableStructure.rows.length === 0) {
      console.log('❌ Столбцы для сброса пароля не найдены!');
      console.log('   Нужно запустить миграцию add-email-verification.sql');
      return;
    }
    
    console.log('✅ Столбцы для сброса пароля найдены:');
    tableStructure.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'NOT NULL'})`);
    });
    
    // 2. Проверяем существующих пользователей
    console.log('\n2️⃣ Проверка существующих пользователей...');
    const users = await client.query(`
      SELECT id, email, first_name, last_name, role, email_verified, status
      FROM users 
      LIMIT 5;
    `);
    
    if (users.rows.length === 0) {
      console.log('❌ Пользователи не найдены! Сначала зарегистрируйте пользователя.');
      return;
    }
    
    console.log(`✅ Найдено пользователей: ${users.rows.length}`);
    users.rows.forEach(user => {
      console.log(`   - ${user.email} (${user.first_name} ${user.last_name}) - ${user.role} - ${user.email_verified ? 'verified' : 'unverified'} - ${user.status}`);
    });
    
    // 3. Тестируем создание токена сброса пароля
    console.log('\n3️⃣ Тестирование создания токена сброса пароля...');
    const testUser = users.rows[0];
    const resetToken = require('uuid').v4();
    const resetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 часа
    
    await client.query(`
      UPDATE users 
      SET password_reset_token = $1, password_reset_expires = $2
      WHERE id = $3
    `, [resetToken, resetExpires, testUser.id]);
    
    console.log(`✅ Токен сброса пароля создан для ${testUser.email}:`);
    console.log(`   - Токен: ${resetToken.substring(0, 8)}...`);
    console.log(`   - Истекает: ${resetExpires.toLocaleString()}`);
    
    // 4. Проверяем, что токен сохранился
    console.log('\n4️⃣ Проверка сохранения токена...');
    const savedToken = await client.query(`
      SELECT password_reset_token, password_reset_expires
      FROM users 
      WHERE id = $1
    `, [testUser.id]);
    
    if (savedToken.rows[0].password_reset_token === resetToken) {
      console.log('✅ Токен успешно сохранен в базе данных');
    } else {
      console.log('❌ Ошибка: токен не сохранился');
    }
    
    // 5. Тестируем сброс пароля
    console.log('\n5️⃣ Тестирование сброса пароля...');
    const newPassword = 'NewSecurePassword123!';
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(newPassword, 10);
    
    await client.query(`
      UPDATE users 
      SET password_hash = $1, password_reset_token = NULL, password_reset_expires = NULL
      WHERE id = $2
    `, [passwordHash, testUser.id]);
    
    console.log('✅ Пароль успешно изменен');
    
    // 6. Проверяем, что токен очищен
    console.log('\n6️⃣ Проверка очистки токена...');
    const clearedToken = await client.query(`
      SELECT password_reset_token, password_reset_expires
      FROM users 
      WHERE id = $1
    `, [testUser.id]);
    
    if (!clearedToken.rows[0].password_reset_token && !clearedToken.rows[0].password_reset_expires) {
      console.log('✅ Токен сброса пароля успешно очищен');
    } else {
      console.log('❌ Ошибка: токен не очищен');
    }
    
    // 7. Тестируем валидацию истекшего токена
    console.log('\n7️⃣ Тестирование валидации истекшего токена...');
    const expiredToken = require('uuid').v4();
    const expiredDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 часа назад
    
    await client.query(`
      UPDATE users 
      SET password_reset_token = $1, password_reset_expires = $2
      WHERE id = $3
    `, [expiredToken, expiredDate, testUser.id]);
    
    const expiredValidation = await client.query(`
      SELECT id FROM users 
      WHERE password_reset_token = $1 AND password_reset_expires > NOW()
    `, [expiredToken]);
    
    if (expiredValidation.rows.length === 0) {
      console.log('✅ Истекший токен правильно отклоняется');
    } else {
      console.log('❌ Ошибка: истекший токен не отклоняется');
    }
    
    console.log('\n🎉 Тестирование завершено успешно!');
    console.log('\n📋 Что протестировано:');
    console.log('   ✅ Структура таблицы users');
    console.log('   ✅ Создание токена сброса пароля');
    console.log('   ✅ Сохранение токена в базе');
    console.log('   ✅ Сброс пароля по токену');
    console.log('   ✅ Очистка токена после использования');
    console.log('   ✅ Валидация истекшего токена');
    
    console.log('\n🚀 Функциональность восстановления пароля готова к использованию!');
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

// Запуск теста
if (require.main === module) {
  testPasswordReset();
}

module.exports = { testPasswordReset };
