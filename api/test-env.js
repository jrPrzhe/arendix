require('dotenv').config();

console.log('🔍 Проверка переменных окружения...\n');

console.log('PORT:', process.env.PORT);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'undefined');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '***' : 'undefined');
console.log('JWT_EXPIRES_IN:', process.env.JWT_EXPIRES_IN);

// Проверяем, что JWT_SECRET установлен
if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET не установлен!');
} else {
  console.log('✅ JWT_SECRET установлен');
}

// Проверяем подключение к базе данных
const { query } = require('./src/config/database');

async function testDB() {
  try {
    const result = await query('SELECT NOW() as time');
    console.log('✅ База данных доступна:', result.rows[0].time);
  } catch (error) {
    console.error('❌ Ошибка подключения к БД:', error.message);
  }
}

testDB(); 