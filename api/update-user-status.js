const { query } = require('./src/config/database');

async function updateUserStatus() {
  try {
    console.log('🔄 Обновление статуса пользователей...\n');

    // Обновляем статус всех пользователей на active
    const result = await query(`
      UPDATE users 
      SET status = 'active' 
      WHERE status = 'pending_verification'
    `);
    
    console.log(`✅ Обновлено ${result.rowCount} пользователей`);

    // Проверяем результат
    const checkResult = await query(`
      SELECT email, role, status 
      FROM users 
      WHERE email IN ('client@arenda.com', 'seller@arenda.com', 'admin@arenda.com')
      ORDER BY email
    `);
    
    console.log('\n📋 Статус тестовых пользователей:');
    checkResult.rows.forEach(user => {
      console.log(`  - ${user.email} (${user.role}): ${user.status}`);
    });

  } catch (error) {
    console.error('❌ Ошибка при обновлении статуса:', error);
  }
}

updateUserStatus(); 