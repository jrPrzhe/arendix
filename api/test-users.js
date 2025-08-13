const { query } = require('./src/config/database');

async function checkUsers() {
  try {
    console.log('🔍 Проверка пользователей в базе данных...');
    
    const result = await query(`
      SELECT id, email, first_name, last_name, role, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 10
    `);

    console.log('✅ Найдено пользователей:', result.rows.length);
    
    if (result.rows.length > 0) {
      console.log('\n📋 Список пользователей:');
      result.rows.forEach((user, index) => {
        console.log(`${index + 1}. ${user.email} (${user.first_name} ${user.last_name}) - ${user.role}`);
      });
    } else {
      console.log('❌ Пользователи не найдены');
    }

  } catch (error) {
    console.error('❌ Ошибка при проверке пользователей:', error);
  }
}

checkUsers().catch(console.error); 