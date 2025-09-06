const { query } = require('./api/src/config/database');
const bcrypt = require('bcrypt');

async function createTestUser() {
  try {
    console.log('🔧 Создание тестового пользователя...');
    
    // Проверяем, существует ли уже пользователь с таким email
    const existingUser = await query('SELECT id FROM users WHERE email = $1', ['test@example.com']);
    
    if (existingUser.rows.length > 0) {
      console.log('✅ Пользователь test@example.com уже существует');
      return;
    }
    
    // Создаем хеш пароля
    const passwordHash = await bcrypt.hash('password123', 10);
    
    // Создаем пользователя
    const result = await query(`
      INSERT INTO users (email, password_hash, first_name, last_name, role, email_verified, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING id, email, first_name, last_name, role
    `, [
      'test@example.com',
      passwordHash,
      'Test',
      'User',
      'client',
      true
    ]);
    
    console.log('✅ Тестовый пользователь создан:', result.rows[0]);
    console.log('📧 Email: test@example.com');
    console.log('🔑 Пароль: password123');
    
  } catch (error) {
    console.error('❌ Ошибка создания пользователя:', error);
  } finally {
    process.exit(0);
  }
}

createTestUser();
