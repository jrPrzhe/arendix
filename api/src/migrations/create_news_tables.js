const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function createNewsTables() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Создание таблиц для системы новостей...');
    
    // Создание таблицы новостей
    await client.query(`
      CREATE TABLE IF NOT EXISTS news (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        content TEXT NOT NULL,
        excerpt TEXT,
        featured_image VARCHAR(500),
        author_id UUID REFERENCES users(id) ON DELETE SET NULL,
        status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
        published_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        views_count INTEGER DEFAULT 0,
        likes_count INTEGER DEFAULT 0,
        meta_title VARCHAR(255),
        meta_description TEXT,
        meta_keywords TEXT,
        category VARCHAR(100),
        tags TEXT[],
        reading_time INTEGER,
        is_featured BOOLEAN DEFAULT FALSE,
        telegram_message_id VARCHAR(50),
        telegram_chat_id VARCHAR(50)
      )
    `);
    console.log('✅ Таблица news создана');
    
    // Создание таблицы тегов
    await client.query(`
      CREATE TABLE IF NOT EXISTS news_tags (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица news_tags создана');
    
    // Создание таблицы связей новостей и тегов
    await client.query(`
      CREATE TABLE IF NOT EXISTS news_tag_relations (
        news_id INTEGER REFERENCES news(id) ON DELETE CASCADE,
        tag_id INTEGER REFERENCES news_tags(id) ON DELETE CASCADE,
        PRIMARY KEY (news_id, tag_id)
      )
    `);
    console.log('✅ Таблица news_tag_relations создана');
    
    // Создание таблицы лайков
    await client.query(`
      CREATE TABLE IF NOT EXISTS news_likes (
        id SERIAL PRIMARY KEY,
        news_id INTEGER REFERENCES news(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(news_id, user_id)
      )
    `);
    console.log('✅ Таблица news_likes создана');
    
    // Создание таблицы просмотров
    await client.query(`
      CREATE TABLE IF NOT EXISTS news_views (
        id SERIAL PRIMARY KEY,
        news_id INTEGER REFERENCES news(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        ip_address INET,
        user_agent TEXT,
        viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица news_views создана');
    
    // Создание индексов для производительности
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_news_status ON news(status);
      CREATE INDEX IF NOT EXISTS idx_news_published_at ON news(published_at);
      CREATE INDEX IF NOT EXISTS idx_news_category ON news(category);
      CREATE INDEX IF NOT EXISTS idx_news_is_featured ON news(is_featured);
      CREATE INDEX IF NOT EXISTS idx_news_author_id ON news(author_id);
      CREATE INDEX IF NOT EXISTS idx_news_slug ON news(slug);
      CREATE INDEX IF NOT EXISTS idx_news_views_count ON news(views_count);
      CREATE INDEX IF NOT EXISTS idx_news_likes_count ON news(likes_count);
      CREATE INDEX IF NOT EXISTS idx_news_tags ON news USING GIN(tags);
      CREATE INDEX IF NOT EXISTS idx_news_likes_news_user ON news_likes(news_id, user_id);
      CREATE INDEX IF NOT EXISTS idx_news_views_news_user ON news_views(news_id, user_id);
      CREATE INDEX IF NOT EXISTS idx_news_tag_relations_news ON news_tag_relations(news_id);
      CREATE INDEX IF NOT EXISTS idx_news_tag_relations_tag ON news_tag_relations(tag_id);
    `);
    console.log('✅ Индексы созданы');
    
    // Создание триггера для обновления updated_at
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);
    
    await client.query(`
      DROP TRIGGER IF EXISTS update_news_updated_at ON news;
      CREATE TRIGGER update_news_updated_at
        BEFORE UPDATE ON news
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
    console.log('✅ Триггер для updated_at создан');
    
    // Создание триггера для подсчета лайков
    await client.query(`
      CREATE OR REPLACE FUNCTION update_news_likes_count()
      RETURNS TRIGGER AS $$
      BEGIN
        IF TG_OP = 'INSERT' THEN
          UPDATE news SET likes_count = likes_count + 1 WHERE id = NEW.news_id;
          RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
          UPDATE news SET likes_count = likes_count - 1 WHERE id = OLD.news_id;
          RETURN OLD;
        END IF;
        RETURN NULL;
      END;
      $$ language 'plpgsql';
    `);
    
    await client.query(`
      DROP TRIGGER IF EXISTS update_news_likes_count_trigger ON news_likes;
      CREATE TRIGGER update_news_likes_count_trigger
        AFTER INSERT OR DELETE ON news_likes
        FOR EACH ROW
        EXECUTE FUNCTION update_news_likes_count();
    `);
    console.log('✅ Триггер для подсчета лайков создан');
    
    console.log('🎉 Все таблицы для системы новостей успешно созданы!');
    
  } catch (error) {
    console.error('❌ Ошибка при создании таблиц:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function rollback() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Откат изменений...');
    
    await client.query(`
      DROP TRIGGER IF EXISTS update_news_likes_count_trigger ON news_likes;
      DROP TRIGGER IF EXISTS update_news_updated_at ON news;
      DROP FUNCTION IF EXISTS update_news_likes_count();
      DROP FUNCTION IF EXISTS update_updated_at_column();
      DROP TABLE IF EXISTS news_views CASCADE;
      DROP TABLE IF EXISTS news_likes CASCADE;
      DROP TABLE IF EXISTS news_tag_relations CASCADE;
      DROP TABLE IF EXISTS news_tags CASCADE;
      DROP TABLE IF EXISTS news CASCADE;
    `);
    
    console.log('✅ Откат завершен');
  } catch (error) {
    console.error('❌ Ошибка при откате:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

// Запуск миграции
if (require.main === module) {
  createNewsTables()
    .then(() => {
      console.log('✅ Миграция завершена успешно');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Миграция завершилась с ошибкой:', error);
      process.exit(1);
    })
    .finally(() => {
      pool.end();
    });
}

module.exports = {
  createNewsTables,
  rollback
};
