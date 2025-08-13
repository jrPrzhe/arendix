const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'arenda',
  password: process.env.DB_PASSWORD || 'admin',
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

async function applyProductImagesMigration() {
  try {
    console.log('🔧 Применение миграции для таблицы product_images...');

    // Создаем таблицу, если не существует (с правильной колонкой image_url)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS product_images (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        image_url TEXT NOT NULL,
        alt_text VARCHAR(255),
        sort_order INTEGER DEFAULT 0,
        is_primary BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Проверяем наличие конфликтующих/старых колонок
    const colsRes = await pool.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'product_images'
    `);
    const cols = colsRes.rows.map(r => r.column_name);

    // Если есть image_path, но нет image_url — мигрируем данные и удаляем image_path
    if (cols.includes('image_path') && !cols.includes('image_url')) {
      console.log('➡️ Найдена колонка image_path без image_url. Добавляем image_url и переносим данные...');
      await pool.query(`ALTER TABLE product_images ADD COLUMN image_url TEXT;`);
      await pool.query(`UPDATE product_images SET image_url = image_path WHERE image_url IS NULL;`);
      await pool.query(`ALTER TABLE product_images DROP COLUMN image_path;`);
      console.log('✅ Колонка image_url добавлена и данные перенесены, image_path удалена');
    }

    // Индексы
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_product_images_sort_order ON product_images(sort_order);
    `);

    // Вывести структуру
    const structure = await pool.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = 'product_images'
      ORDER BY ordinal_position;
    `);
    console.log('📋 Структура product_images:');
    structure.rows.forEach(c => console.log(` - ${c.column_name}: ${c.data_type}`));

    console.log('✅ Миграция product_images завершена');
  } catch (error) {
    console.error('❌ Ошибка применения миграции:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

applyProductImagesMigration();