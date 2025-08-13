const { query } = require('./src/config/database');

async function checkUsers() {
  try {
    console.log('🔍 Проверяем пользователей в базе данных...');
    
    const result = await query(`
      SELECT id, email, first_name, last_name, role 
      FROM users 
      ORDER BY created_at DESC
    `);
    
    console.log('Пользователи:');
    result.rows.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.first_name} ${user.last_name}) - ${user.role}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

checkUsers(); 