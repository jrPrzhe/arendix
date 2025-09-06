const { query } = require('./api/src/config/database');

async function checkAdminPassword() {
  try {
    console.log('🔍 Проверка пароля админа...');
    
    const admin = await query(`
      SELECT id, email, password_hash, role FROM users WHERE role = 'admin' LIMIT 1
    `);
    
    if (admin.rows.length > 0) {
      console.log('👤 Админ найден:');
      console.log('  ID:', admin.rows[0].id);
      console.log('  Email:', admin.rows[0].email);
      console.log('  Role:', admin.rows[0].role);
      console.log('  Password hash:', admin.rows[0].password_hash);
      
      // Попробуем создать простой пароль
      const bcrypt = require('bcrypt');
      const testPassword = 'admin123';
      const hashedPassword = await bcrypt.hash(testPassword, 10);
      
      console.log('\n🔄 Обновление пароля админа...');
      await query(`
        UPDATE users SET password_hash = $1 WHERE id = $2
      `, [hashedPassword, admin.rows[0].id]);
      
      console.log('✅ Пароль обновлен на: admin123');
      
    } else {
      console.log('❌ Админ не найден');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

checkAdminPassword();


