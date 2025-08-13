const { query } = require('./src/config/database');

async function checkSpecificUser() {
  try {
    console.log('🔍 Проверка конкретного пользователя...\n');

    // Проверка пользователя client@arenda.com
    console.log('1️⃣ Проверка пользователя client@arenda.com...');
    const userResult = await query(`
      SELECT id, email, password_hash, role, status, email_verified, first_name, last_name
      FROM users 
      WHERE email = $1
    `, ['client@arenda.com']);
    
    if (userResult.rows.length > 0) {
      const user = userResult.rows[0];
      console.log('✅ Пользователь найден:');
      console.log(`  - ID: ${user.id}`);
      console.log(`  - Email: ${user.email}`);
      console.log(`  - Role: ${user.role}`);
      console.log(`  - Status: ${user.status}`);
      console.log(`  - Email verified: ${user.email_verified}`);
      console.log(`  - Name: ${user.first_name} ${user.last_name}`);
      console.log(`  - Password hash: ${user.password_hash ? 'Есть' : 'Отсутствует'}`);
    } else {
      console.log('❌ Пользователь client@arenda.com не найден');
    }

    // Проверка всех пользователей
    console.log('\n2️⃣ Все пользователи в системе:');
    const allUsers = await query(`
      SELECT email, role, status, email_verified
      FROM users 
      ORDER BY created_at DESC
    `);
    
    allUsers.rows.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.email} (${user.role}) - status: ${user.status}, verified: ${user.email_verified}`);
    });

  } catch (error) {
    console.error('❌ Ошибка при проверке пользователя:', error);
  }
}

checkSpecificUser(); 