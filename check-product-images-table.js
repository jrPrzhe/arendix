const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda',
  password: 'admin',
  port: 5432,
});

async function checkProductImagesTable() {
  try {
    console.log('🔍 Проверка таблицы product_images...\n');
    
    // 1. Проверяем существование таблицы
    console.log('1. Проверка существования таблицы:');
    const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'product_images'
      );
    `);
    
    if (tableExists.rows[0].exists) {
      console.log('✅ Таблица product_images существует');
    } else {
      console.log('❌ Таблица product_images НЕ существует');
      console.log('📝 Создаем таблицу...');
      
      // Создаем таблицу
      await pool.query(`
        CREATE TABLE IF NOT EXISTS product_images (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
          image_path VARCHAR(500) NOT NULL,
          is_primary BOOLEAN DEFAULT false,
          sort_order INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      
      // Создаем индексы
      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
        CREATE INDEX IF NOT EXISTS idx_product_images_sort_order ON product_images(sort_order);
        CREATE INDEX IF NOT EXISTS idx_product_images_is_primary ON product_images(is_primary);
      `);
      
      console.log('✅ Таблица product_images создана');
    }
    
    // 2. Проверяем структуру таблицы
    console.log('\n2. Проверка структуры таблицы:');
    const columns = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product_images'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Структура таблицы product_images:');
    columns.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'})`);
    });
    
    // 3. Проверяем количество записей
    console.log('\n3. Проверка данных:');
    const count = await pool.query('SELECT COUNT(*) FROM product_images;');
    console.log(`📊 Количество записей: ${count.rows[0].count}`);
    
    if (parseInt(count.rows[0].count) > 0) {
      const sample = await pool.query('SELECT * FROM product_images LIMIT 3;');
      console.log('📋 Примеры записей:');
      sample.rows.forEach((row, index) => {
        console.log(`   ${index + 1}. ID: ${row.id}, Product: ${row.product_id}, Path: ${row.image_path}, Primary: ${row.is_primary}`);
      });
    }
    
    console.log('\n✅ Проверка завершена');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkProductImagesTable(); 

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda',
  password: 'admin',
  port: 5432,
});

async function checkProductImagesTable() {
  try {
    console.log('🔍 Проверка таблицы product_images...\n');
    
    // 1. Проверяем существование таблицы
    console.log('1. Проверка существования таблицы:');
    const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'product_images'
      );
    `);
    
    if (tableExists.rows[0].exists) {
      console.log('✅ Таблица product_images существует');
    } else {
      console.log('❌ Таблица product_images НЕ существует');
      console.log('📝 Создаем таблицу...');
      
      // Создаем таблицу
      await pool.query(`
        CREATE TABLE IF NOT EXISTS product_images (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
          image_path VARCHAR(500) NOT NULL,
          is_primary BOOLEAN DEFAULT false,
          sort_order INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      
      // Создаем индексы
      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
        CREATE INDEX IF NOT EXISTS idx_product_images_sort_order ON product_images(sort_order);
        CREATE INDEX IF NOT EXISTS idx_product_images_is_primary ON product_images(is_primary);
      `);
      
      console.log('✅ Таблица product_images создана');
    }
    
    // 2. Проверяем структуру таблицы
    console.log('\n2. Проверка структуры таблицы:');
    const columns = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product_images'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Структура таблицы product_images:');
    columns.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'})`);
    });
    
    // 3. Проверяем количество записей
    console.log('\n3. Проверка данных:');
    const count = await pool.query('SELECT COUNT(*) FROM product_images;');
    console.log(`📊 Количество записей: ${count.rows[0].count}`);
    
    if (parseInt(count.rows[0].count) > 0) {
      const sample = await pool.query('SELECT * FROM product_images LIMIT 3;');
      console.log('📋 Примеры записей:');
      sample.rows.forEach((row, index) => {
        console.log(`   ${index + 1}. ID: ${row.id}, Product: ${row.product_id}, Path: ${row.image_path}, Primary: ${row.is_primary}`);
      });
    }
    
    console.log('\n✅ Проверка завершена');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkProductImagesTable(); 