const { query } = require('../config/database');

async function createPromotionsTables() {
  try {
    console.log('🔄 Создание таблиц для акций (promotions)...');

    await query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

    // Статус акции: draft, published, hidden, expired, unavailable
    try {
      await query("CREATE TYPE promotion_status AS ENUM ('draft', 'published', 'hidden', 'expired', 'unavailable')");
    } catch (e) {
      if (e.code !== '42710') throw e; // already exists
    }

    await query(`
      CREATE TABLE IF NOT EXISTS promotions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        cover_image_url TEXT,
        price DECIMAL(10,2) NOT NULL,
        status promotion_status NOT NULL DEFAULT 'draft',
        starts_at TIMESTAMP WITH TIME ZONE,
        ends_at TIMESTAMP WITH TIME ZONE,
        featured BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        CONSTRAINT promotions_price_check CHECK (price >= 0)
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS promotion_items (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        promotion_id UUID NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        sort_order INTEGER DEFAULT 0,
        UNIQUE(promotion_id, product_id)
      )
    `);

    await query('CREATE INDEX IF NOT EXISTS idx_promotions_seller ON promotions(seller_id, status)');
    await query('CREATE INDEX IF NOT EXISTS idx_promotion_items_promotion ON promotion_items(promotion_id)');

    console.log('✅ Таблицы promotions и promotion_items готовы');
  } catch (error) {
    console.error('❌ Ошибка создания таблиц promotions:', error);
    throw error;
  }
}

// Запуск напрямую
if (require.main === module) {
  createPromotionsTables().then(() => {
    console.log('🎉 Таблицы акций созданы');
    process.exit(0);
  }).catch((e) => {
    console.error('💥 Ошибка:', e);
    process.exit(1);
  });
}

module.exports = { createPromotionsTables };




