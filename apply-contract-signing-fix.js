const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Конфигурация базы данных
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda_platform',
  password: 'admin',
  port: 5433,
});

async function applyMigration() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Применяем миграцию исправления полей подписи договора...');
    
    // Читаем файл миграции
    const migrationPath = path.join(__dirname, 'database', 'migrations', '034_fix_contract_signing_fields.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📋 SQL миграции загружен, применяем...');
    
    // Применяем миграцию
    await client.query(migrationSQL);
    
    console.log('✅ Миграция успешно применена!');
    
    // Проверяем результат
    const result = await client.query(`
      SELECT 
        column_name, 
        data_type, 
        is_nullable, 
        column_default
      FROM information_schema.columns 
      WHERE table_name = 'bookings' 
      AND column_name IN (
        'client_agreement_accepted', 'client_agreement_accepted_at',
        'seller_agreement_accepted', 'seller_agreement_accepted_at',
        'client_contract_data', 'seller_contract_data',
        'contract_type', 'delivery_type', 'delivery_address', 'delivery_cost',
        'item_transferred_at', 'item_returned_at',
        'agreement_terms', 'agreement_version'
      )
      ORDER BY column_name
    `);
    
    console.log('📊 Результат применения миграции:');
    console.table(result.rows);
    
    // Проверяем существующие бронирования
    const bookingsResult = await client.query(`
      SELECT 
        id, 
        status, 
        client_agreement_accepted,
        seller_agreement_accepted,
        contract_type,
        delivery_type
      FROM bookings 
      LIMIT 5
    `);
    
    console.log('📋 Примеры существующих бронирований:');
    console.table(bookingsResult.rows);
    
  } catch (error) {
    console.error('❌ Ошибка применения миграции:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    await applyMigration();
    console.log('🎉 Миграция завершена успешно!');
  } catch (error) {
    console.error('💥 Критическая ошибка:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
