const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function findUsers() {
  try {
    console.log('🔍 Ищем пользователей в базе данных...');
    
    // Ищем продавцов
    const sellersResult = await pool.query(`
      SELECT id, email, first_name, last_name, role, status, created_at
      FROM users 
      WHERE role = 'seller'
      ORDER BY created_at DESC
    `);
    
    console.log('\n📋 Продавцы:');
    if (sellersResult.rows.length === 0) {
      console.log('   - Продавцы не найдены');
    } else {
      sellersResult.rows.forEach((seller, index) => {
        console.log(`   ${index + 1}. ${seller.email} (${seller.first_name} ${seller.last_name}) - ${seller.status}`);
      });
    }
    
    // Ищем клиентов
    const clientsResult = await pool.query(`
      SELECT id, email, first_name, last_name, role, status, created_at
      FROM users 
      WHERE role = 'client'
      ORDER BY created_at DESC
      LIMIT 10
    `);
    
    console.log('\n📋 Клиенты (первые 10):');
    if (clientsResult.rows.length === 0) {
      console.log('   - Клиенты не найдены');
    } else {
      clientsResult.rows.forEach((client, index) => {
        console.log(`   ${index + 1}. ${client.email} (${client.first_name} ${client.last_name}) - ${client.status}`);
      });
    }
    
    // Ищем бронирования
    const bookingsResult = await pool.query(`
      SELECT b.id, b.status, b.created_at, 
             p.title as product_title,
             c.email as client_email,
             s.email as seller_email
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `);
    
    console.log('\n📋 Бронирования (первые 10):');
    if (bookingsResult.rows.length === 0) {
      console.log('   - Бронирования не найдены');
    } else {
      bookingsResult.rows.forEach((booking, index) => {
        console.log(`   ${index + 1}. ID: ${booking.id}, Статус: ${booking.status}, Товар: ${booking.product_title}`);
        console.log(`      Клиент: ${booking.client_email}, Продавец: ${booking.seller_email}`);
      });
    }
    
    // Проверяем конкретное бронирование из ошибки
    const specificBookingId = '98a021cf-2c71-425a-b777-baea80c27e22';
    console.log(`\n🔍 Проверяем бронирование ${specificBookingId}...`);
    
    const specificBookingResult = await pool.query(`
      SELECT b.*, p.title as product_title, p.seller_id,
             c.email as client_email, c.first_name as client_first_name, c.last_name as client_last_name,
             s.email as seller_email, s.first_name as seller_first_name, s.last_name as seller_last_name
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      WHERE b.id = $1
    `, [specificBookingId]);
    
    if (specificBookingResult.rows.length === 0) {
      console.log('   ❌ Бронирование не найдено');
    } else {
      const booking = specificBookingResult.rows[0];
      console.log('   ✅ Бронирование найдено:');
      console.log(`      - ID: ${booking.id}`);
      console.log(`      - Статус: ${booking.status}`);
      console.log(`      - Товар: ${booking.product_title}`);
      console.log(`      - Клиент: ${booking.client_email} (${booking.client_first_name} ${booking.client_last_name})`);
      console.log(`      - Продавец: ${booking.seller_email} (${booking.seller_first_name} ${booking.seller_last_name})`);
      console.log(`      - ID продавца в таблице: ${booking.seller_id}`);
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

findUsers();
