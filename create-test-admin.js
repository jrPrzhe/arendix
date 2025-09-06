const { query } = require('./api/src/config/database');

async function createTestAdmin() {
  try {
    console.log('🔄 Создание тестового админа...');
    
    // Проверяем, есть ли уже админ
    const existingAdmin = await query(`
      SELECT id, email, role FROM users WHERE role = 'admin' LIMIT 1
    `);
    
    if (existingAdmin.rows.length > 0) {
      console.log('✅ Админ уже существует:', existingAdmin.rows[0].email);
      return;
    }
    
    // Создаем тестового админа
    const admin = await query(`
      INSERT INTO users (email, password_hash, role, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      RETURNING id, email, role
    `, ['admin@test.com', '$2b$10$test.hash.for.admin', 'admin', 'active']);
    
    console.log('✅ Тестовый админ создан:', admin.rows[0]);
    
  } catch (error) {
    console.error('❌ Ошибка создания админа:', error);
  } finally {
    process.exit(0);
  }
}

createTestAdmin();


