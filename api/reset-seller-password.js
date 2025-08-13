const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function resetSellerPassword() {
  try {
    console.log('🔍 Сбрасываем пароль продавца для тестирования...');
    
    const sellerEmail = '4@mail.ru';
    const newPassword = '444444'; // Простой пароль для тестирования
    
    // Хешируем пароль (простой хеш для тестирования)
    const bcrypt = require('bcryptjs');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hashSync(newPassword, saltRounds);
    
    // Обновляем пароль
    const result = await pool.query(`
      UPDATE users 
      SET password_hash = $1, updated_at = NOW()
      WHERE email = $2 AND role = 'seller'
      RETURNING id, email, first_name, last_name
    `, [hashedPassword, sellerEmail]);
    
    if (result.rows.length === 0) {
      console.log('❌ Продавец не найден');
      return;
    }
    
    const seller = result.rows[0];
    console.log('✅ Пароль обновлен для продавца:', {
      id: seller.id,
      email: seller.email,
      name: `${seller.first_name} ${seller.last_name}`,
      newPassword: newPassword
    });
    
    console.log('\n📋 Теперь можно использовать для тестирования:');
    console.log(`   Email: ${seller.email}`);
    console.log(`   Пароль: ${newPassword}`);
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
    
    if (error.message.includes('bcrypt')) {
      console.log('\n💡 Установите bcrypt: npm install bcrypt');
    }
  } finally {
    await pool.end();
  }
}

resetSellerPassword();
