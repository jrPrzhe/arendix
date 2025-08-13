const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function verifySellerEmail() {
  try {
    console.log('🔍 Подтверждаем email продавца...');
    
    const sellerEmail = '4@mail.ru';
    
    // Проверяем текущий статус
    const statusCheck = await pool.query(`
      SELECT id, email, first_name, last_name, email_verified, status
      FROM users 
      WHERE email = $1 AND role = 'seller'
    `, [sellerEmail]);
    
    if (statusCheck.rows.length === 0) {
      console.log('❌ Продавец не найден');
      return;
    }
    
    const seller = statusCheck.rows[0];
    console.log('📋 Текущий статус продавца:', {
      id: seller.id,
      email: seller.email,
      name: `${seller.first_name} ${seller.last_name}`,
      email_verified: seller.email_verified,
      status: seller.status
    });
    
    // Подтверждаем email и активируем пользователя
    const result = await pool.query(`
      UPDATE users 
      SET email_verified = true, status = 'active', updated_at = NOW()
      WHERE email = $1 AND role = 'seller'
      RETURNING id, email, first_name, last_name, email_verified, status
    `, [sellerEmail]);
    
    if (result.rows.length === 0) {
      console.log('❌ Не удалось обновить статус');
      return;
    }
    
    const updatedSeller = result.rows[0];
    console.log('✅ Email подтвержден и статус обновлен:', {
      id: updatedSeller.id,
      email: updatedSeller.email,
      name: `${updatedSeller.first_name} ${updatedSeller.last_name}`,
      email_verified: updatedSeller.email_verified,
      status: updatedSeller.status
    });
    
    console.log('\n📋 Теперь можно использовать для тестирования:');
    console.log(`   Email: ${updatedSeller.email}`);
    console.log(`   Пароль: 444444`);
    console.log(`   Email подтвержден: ${updatedSeller.email_verified}`);
    console.log(`   Статус: ${updatedSeller.status}`);
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

verifySellerEmail();
