const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: 'localhost',
  port: 5433,
  database: 'arenda_platform',
  user: 'postgres',
  password: 'admin'
});

async function checkAndFixDatabase() {
  try {
    console.log('🔍 Проверка структуры базы данных...');
    
    // Check if location columns exist in users table
    const locationColumns = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name LIKE 'location%'
    `);
    console.log('📍 Колонки геолокации в таблице users:', locationColumns.rows.map(r => r.column_name));
    
    // Check if seller_addresses table exists
    const addressTable = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'seller_addresses'
    `);
    console.log('🏠 Таблица seller_addresses существует:', addressTable.rows.length > 0);
    
    // Check if product_addresses table exists
    const productAddressTable = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'product_addresses'
    `);
    console.log('📦 Таблица product_addresses существует:', productAddressTable.rows.length > 0);
    
    // Check delivery columns in products table
    const deliveryColumns = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'products' AND column_name IN ('delivery_type', 'delivery_cost', 'delivery_radius')
    `);
    console.log('🚚 Колонки доставки в таблице products:', deliveryColumns.rows.map(r => r.column_name));
    
    // Check if product_images table exists
    const productImagesTable = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'product_images'
    `);
    console.log('🖼️ Таблица product_images существует:', productImagesTable.rows.length > 0);
    
    // Apply missing migrations if needed
    if (locationColumns.rows.length === 0) {
      console.log('⚠️ Колонки геолокации отсутствуют. Применяем миграцию 005...');
      const migration005 = fs.readFileSync(path.join(__dirname, '..', 'migrations', '005_seller_location.sql'), 'utf8');
      await pool.query(migration005);
      console.log('✅ Миграция 005 применена');
    }
    
    if (addressTable.rows.length === 0) {
      console.log('⚠️ Таблица seller_addresses отсутствует. Применяем миграцию 006...');
      const migration006 = fs.readFileSync(path.join(__dirname, '..', 'migrations', '006_seller_addresses_and_delivery.sql'), 'utf8');
      await pool.query(migration006);
      console.log('✅ Миграция 006 применена');
    }
    
    if (productImagesTable.rows.length === 0) {
      console.log('⚠️ Таблица product_images отсутствует. Применяем миграцию 007...');
      const migration007 = fs.readFileSync(path.join(__dirname, '..', 'migrations', '007_product_images.sql'), 'utf8');
      await pool.query(migration007);
      console.log('✅ Миграция 007 применена');
    }
    
    console.log('✅ Проверка завершена');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkAndFixDatabase(); 
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: 'localhost',
  port: 5433,
  database: 'arenda_platform',
  user: 'postgres',
  password: 'admin'
});

async function checkAndFixDatabase() {
  try {
    console.log('🔍 Проверка структуры базы данных...');
    
    // Check if location columns exist in users table
    const locationColumns = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name LIKE 'location%'
    `);
    console.log('📍 Колонки геолокации в таблице users:', locationColumns.rows.map(r => r.column_name));
    
    // Check if seller_addresses table exists
    const addressTable = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'seller_addresses'
    `);
    console.log('🏠 Таблица seller_addresses существует:', addressTable.rows.length > 0);
    
    // Check if product_addresses table exists
    const productAddressTable = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'product_addresses'
    `);
    console.log('📦 Таблица product_addresses существует:', productAddressTable.rows.length > 0);
    
    // Check delivery columns in products table
    const deliveryColumns = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'products' AND column_name IN ('delivery_type', 'delivery_cost', 'delivery_radius')
    `);
    console.log('🚚 Колонки доставки в таблице products:', deliveryColumns.rows.map(r => r.column_name));
    
    // Check if product_images table exists
    const productImagesTable = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'product_images'
    `);
    console.log('🖼️ Таблица product_images существует:', productImagesTable.rows.length > 0);
    
    // Apply missing migrations if needed
    if (locationColumns.rows.length === 0) {
      console.log('⚠️ Колонки геолокации отсутствуют. Применяем миграцию 005...');
      const migration005 = fs.readFileSync(path.join(__dirname, '..', 'migrations', '005_seller_location.sql'), 'utf8');
      await pool.query(migration005);
      console.log('✅ Миграция 005 применена');
    }
    
    if (addressTable.rows.length === 0) {
      console.log('⚠️ Таблица seller_addresses отсутствует. Применяем миграцию 006...');
      const migration006 = fs.readFileSync(path.join(__dirname, '..', 'migrations', '006_seller_addresses_and_delivery.sql'), 'utf8');
      await pool.query(migration006);
      console.log('✅ Миграция 006 применена');
    }
    
    if (productImagesTable.rows.length === 0) {
      console.log('⚠️ Таблица product_images отсутствует. Применяем миграцию 007...');
      const migration007 = fs.readFileSync(path.join(__dirname, '..', 'migrations', '007_product_images.sql'), 'utf8');
      await pool.query(migration007);
      console.log('✅ Миграция 007 применена');
    }
    
    console.log('✅ Проверка завершена');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkAndFixDatabase(); 