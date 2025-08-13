const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function applyMainImageMigration() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Применяем миграцию для добавления столбца is_main...\n');
    
    // Читаем SQL файл
    const sqlPath = path.join(__dirname, 'add-main-image-column.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📄 SQL скрипт загружен');
    console.log('📝 Применяем миграцию...\n');
    
    // Выполняем SQL скрипт
    const result = await pool.query(sqlContent);
    
    console.log('✅ Миграция успешно применена!');
    
    // Проверяем результат
    if (result.rows && result.rows.length > 0) {
      console.log('\n📊 Результат проверки:');
      result.rows.forEach(row => {
        console.log(`  Таблица: ${row.table_name}`);
        console.log(`  Столбец: ${row.column_name}`);
        console.log(`  Тип: ${row.data_type}`);
        console.log(`  Nullable: ${row.is_nullable}`);
        console.log(`  Default: ${row.column_default}`);
        console.log('  ---');
      });
    }
    
    // Проверяем текущее состояние таблицы
    console.log('\n🔍 Проверяем текущее состояние таблицы product_images...');
    const checkResult = await pool.query(`
      SELECT 
        COUNT(*) as total_images,
        COUNT(CASE WHEN is_main = true THEN 1 END) as main_images,
        COUNT(CASE WHEN is_main = false THEN 1 END) as regular_images
      FROM product_images
    `);
    
    if (checkResult.rows.length > 0) {
      const stats = checkResult.rows[0];
      console.log(`📸 Всего фотографий: ${stats.total_images}`);
      console.log(`⭐ Главных фотографий: ${stats.main_images}`);
      console.log(`📷 Обычных фотографий: ${stats.regular_images}`);
    }
    
    // Проверяем товары с фотографиями
    console.log('\n🏷️ Проверяем товары с фотографиями...');
    const productsResult = await pool.query(`
      SELECT 
        p.id,
        p.title,
        COUNT(pi.id) as total_images,
        COUNT(CASE WHEN pi.is_main = true THEN 1 END) as main_images
      FROM products p
      LEFT JOIN product_images pi ON p.id = pi.product_id
      GROUP BY p.id, p.title
      HAVING COUNT(pi.id) > 0
      ORDER BY p.title
    `);
    
    if (productsResult.rows.length > 0) {
      console.log(`📦 Найдено товаров с фотографиями: ${productsResult.rows.length}`);
      productsResult.rows.forEach(product => {
        console.log(`  ${product.title}: ${product.total_images} фото (${product.main_images} главных)`);
      });
    } else {
      console.log('❌ Товары с фотографиями не найдены');
    }
    
  } catch (error) {
    console.error('❌ Ошибка применения миграции:', error);
  } finally {
    await pool.end();
  }
}

applyMainImageMigration();
