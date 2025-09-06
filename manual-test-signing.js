#!/usr/bin/env node

const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda_platform',
  password: 'admin',
  port: 5433,
});

async function testSigning() {
  let client;
  try {
    client = await pool.connect();
    
    console.log('🔍 Поиск черновых бронирований...');
    
    // Найдем черновик
    const draftResult = await client.query(`
      SELECT id, status, client_id, seller_id, product_id
      FROM bookings 
      WHERE status = 'draft' 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    
    if (draftResult.rows.length === 0) {
      console.log('❌ Нет черновых бронирований для тестирования');
      return;
    }
    
    const booking = draftResult.rows[0];
    console.log('✅ Найдено черновое бронирование:', booking.id);
    console.log('   Статус:', booking.status);
    
    // Симулируем подписание договора клиентом
    console.log('📝 Симулируем подписание договора клиентом...');
    
    const contractData = {
      client_agreement: 'Да, согласен',
      agreement_date: new Date().toISOString(),
      contract_number: 'ДОГ-TEST-' + Date.now()
    };
    
    await client.query(`
      UPDATE bookings 
      SET 
        status = 'pending',
        client_signed_at = NOW(),
        client_contract_data = $1,
        updated_at = NOW()
      WHERE id = $2
    `, [JSON.stringify(contractData), booking.id]);
    
    console.log('✅ Статус обновлен на "pending"');
    
    // Проверим результат
    const updatedResult = await client.query(`
      SELECT id, status, client_signed_at, seller_signed_at, client_contract_data
      FROM bookings 
      WHERE id = $1
    `, [booking.id]);
    
    const updated = updatedResult.rows[0];
    console.log('🔍 Результат:');
    console.log('   ID:', updated.id);
    console.log('   Статус:', updated.status);
    console.log('   Клиент подписал:', updated.client_signed_at);
    console.log('   Продавец подписал:', updated.seller_signed_at);
    console.log('   Данные договора:', !!updated.client_contract_data);
    
    // Проверим, видит ли продавец это бронирование
    console.log('🔍 Проверяем видимость для продавца...');
    const sellerResult = await client.query(`
      SELECT id, status 
      FROM bookings 
      WHERE seller_id = $1 AND status != 'draft'
      ORDER BY updated_at DESC
    `, [booking.seller_id]);
    
    console.log('📋 Бронирования продавца (без черновиков):');
    sellerResult.rows.forEach(row => {
      console.log(`   ${row.id}: ${row.status}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

testSigning();





