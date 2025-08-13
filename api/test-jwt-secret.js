require('dotenv').config();

console.log('🔍 Проверка JWT_SECRET...\n');

console.log('1️⃣ Прямая проверка process.env.JWT_SECRET:');
console.log('Значение:', process.env.JWT_SECRET);
console.log('Тип:', typeof process.env.JWT_SECRET);
console.log('Длина:', process.env.JWT_SECRET ? process.env.JWT_SECRET.length : 0);

console.log('\n2️⃣ Проверка через require в контроллере...');
const authController = require('./src/controllers/authController');

console.log('\n3️⃣ Проверка переменных в контроллере...');
console.log('JWT_SECRET в контроллере:', process.env.JWT_SECRET ? 'Есть' : 'Отсутствует');

console.log('\n4️⃣ Тест создания JWT токена...');
const jwt = require('jsonwebtoken');

try {
  const testToken = jwt.sign(
    { test: 'data' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  console.log('✅ JWT токен создан успешно');
  console.log('Длина токена:', testToken.length);
} catch (error) {
  console.log('❌ Ошибка создания JWT токена:', error.message);
} 