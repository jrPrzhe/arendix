const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

// Конфигурация базы данных
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda_platform',
  password: 'admin',
  port: 5433,
});

async function resetSellerPassword() {
  try {
    console.log('🔐 Сброс пароля для продавца topbloggirs@gmail.com...\n');
    
    // 1. Проверяем существование пользователя
    console.log('1. Поиск пользователя...');
    const userResult = await pool.query(`
      SELECT id, email, role FROM users 
      WHERE email = 'topbloggirs@gmail.com'
    `);
    
    if (userResult.rows.length === 0) {
      console.log('❌ Пользователь не найден');
      return;
    }
    
    const user = userResult.rows[0];
    console.log('✅ Пользователь найден:', {
      id: user.id,
      email: user.email,
      role: user.role
    });
    
    // 2. Генерируем новый пароль
    const newPassword = 'seller123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    console.log('🔑 Новый пароль:', newPassword);
    
    // 3. Обновляем пароль
    console.log('3. Обновление пароля...');
    await pool.query(`
      UPDATE users 
      SET password_hash = $1, updated_at = NOW()
      WHERE id = $2
    `, [hashedPassword, user.id]);
    
    console.log('✅ Пароль успешно обновлен');
    console.log('\n📋 Данные для входа:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Пароль: ${newPassword}`);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

resetSellerPassword().catch(console.error);

