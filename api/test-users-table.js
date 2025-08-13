const { query } = require('./src/config/database');

async function testUsersTable() {
  try {
    console.log('🔍 Проверка структуры таблицы users...\n');
    
    // Проверяем структуру таблицы
    const structureResult = await query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Структура таблицы users:');
    structureResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });
    
    // Проверяем количество пользователей
    const countResult = await query('SELECT COUNT(*) as count FROM users');
    console.log(`\n👥 Количество пользователей: ${countResult.rows[0].count}`);
    
    // Пробуем создать тестового пользователя
    console.log('\n🧪 Тест создания пользователя...');
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('test123', 10);
    
    const insertResult = await query(`
      INSERT INTO users (email, password_hash, first_name, last_name, phone, role, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, email, first_name, last_name, role
    `, ['test-table@test.com', hashedPassword, 'Test', 'Table', '+1234567890', 'client', false]);
    
    console.log('✅ Пользователь создан:', insertResult.rows[0]);
    
    // Удаляем тестового пользователя
    await query('DELETE FROM users WHERE email = $1', ['test-table@test.com']);
    console.log('🗑️ Тестовый пользователь удален');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.error('Детали:', error);
  }
}

testUsersTable(); 