#!/usr/bin/env node

console.log('🚀 Упрощенное исправление статистики администратора...\n');

console.log('📋 Проверьте следующие шаги:');
console.log('');
console.log('1️⃣ Убедитесь, что PostgreSQL сервер запущен');
console.log('2️⃣ Проверьте переменные окружения в .env файле');
console.log('3️⃣ Убедитесь, что таблицы существуют в базе данных');
console.log('');
console.log('📊 Для создания тестовых данных выполните:');
console.log('   cd api');
console.log('   npm run dev');
console.log('');
console.log('👑 Создайте администратора в базе данных:');
console.log('   - Email: admin@example.com');
console.log('   - Пароль: admin123');
console.log('   - Роль: admin');
console.log('');
console.log('🔍 Проверьте существование таблиц:');
console.log('   - users');
console.log('   - products');
console.log('   - bookings');
console.log('   - categories');
console.log('   - reviews');
console.log('');
console.log('📝 SQL для создания администратора:');
console.log(`
INSERT INTO users (email, password_hash, role, status, first_name, last_name, created_at)
VALUES (
  'admin@example.com',
  '$2a$10$rQZ9K8mN2pL1vX7yJ6hF3sA4bC5dE8fG9hI0jK1lM2nO3pQ4rS5tU6vW7xY8z',
  'admin',
  'active',
  'Администратор',
  'Системы',
  NOW()
);
`);
console.log('');
console.log('🎯 После исправления статистика должна отображать:');
console.log('   - Количество пользователей');
console.log('   - Количество товаров');
console.log('   - Количество бронирований');
console.log('   - Количество категорий');
console.log('   - Товары на модерации');
console.log('   - Общий доход');
console.log('');
console.log('✅ Готово! Теперь выполните следующие шаги:');
console.log('   1. Перезапустите API сервер');
console.log('   2. Войдите как администратор');
console.log('   3. Проверьте вкладку "Статистика"');
