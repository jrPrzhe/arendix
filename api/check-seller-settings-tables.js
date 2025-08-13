const { query } = require('./src/config/database.js');

async function checkSellerSettingsTables() {
  try {
    console.log('🔍 Проверка таблиц для настроек продавца...\n');

    // 1. Проверяем таблицу seller_category_settings
    console.log('1. Проверка таблицы seller_category_settings:');
    try {
      const result = await query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'seller_category_settings'
        );
      `);
      
      if (result.rows[0].exists) {
        console.log('   ✅ Таблица seller_category_settings существует');
      } else {
        console.log('   ❌ Таблица seller_category_settings не существует');
        console.log('   🔧 Создаем таблицу...');
        
        await query(`
          CREATE TABLE seller_category_settings (
            id SERIAL PRIMARY KEY,
            seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
            is_visible BOOLEAN DEFAULT true,
            display_order INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(seller_id, category_id)
          );
        `);
        
        await query(`
          CREATE INDEX idx_seller_category_settings_seller_id ON seller_category_settings(seller_id);
        `);
        
        await query(`
          CREATE INDEX idx_seller_category_settings_order ON seller_category_settings(seller_id, display_order);
        `);
        
        console.log('   ✅ Таблица seller_category_settings создана');
      }
    } catch (error) {
      console.log('   ❌ Ошибка при проверке seller_category_settings:', error.message);
    }

    // 2. Проверяем таблицу seller_schedule
    console.log('\n2. Проверка таблицы seller_schedule:');
    try {
      const result = await query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'seller_schedule'
        );
      `);
      
      if (result.rows[0].exists) {
        console.log('   ✅ Таблица seller_schedule существует');
      } else {
        console.log('   ❌ Таблица seller_schedule не существует');
        console.log('   🔧 Создаем таблицу...');
        
        await query(`
          CREATE TABLE seller_schedule (
            id SERIAL PRIMARY KEY,
            seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
            is_working_day BOOLEAN DEFAULT true,
            open_time TIME,
            close_time TIME,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(seller_id, day_of_week)
          );
        `);
        
        await query(`
          CREATE INDEX idx_seller_schedule_seller_id ON seller_schedule(seller_id);
        `);
        
        console.log('   ✅ Таблица seller_schedule создана');
      }
    } catch (error) {
      console.log('   ❌ Ошибка при проверке seller_schedule:', error.message);
    }

    // 3. Проверяем таблицу seller_banners
    console.log('\n3. Проверка таблицы seller_banners:');
    try {
      const result = await query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'seller_banners'
        );
      `);
      
      if (result.rows[0].exists) {
        console.log('   ✅ Таблица seller_banners существует');
      } else {
        console.log('   ❌ Таблица seller_banners не существует');
        console.log('   🔧 Создаем таблицу...');
        
        await query(`
          CREATE TABLE seller_banners (
            id SERIAL PRIMARY KEY,
            seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            banner_image_url TEXT,
            banner_title TEXT,
            banner_subtitle TEXT,
            banner_button_text TEXT,
            banner_button_url TEXT,
            is_active BOOLEAN DEFAULT true,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `);
        
        await query(`
          CREATE INDEX idx_seller_banners_seller_id ON seller_banners(seller_id);
        `);
        
        console.log('   ✅ Таблица seller_banners создана');
      }
    } catch (error) {
      console.log('   ❌ Ошибка при проверке seller_banners:', error.message);
    }

    // 4. Проверяем таблицу seller_addresses
    console.log('\n4. Проверка таблицы seller_addresses:');
    try {
      const result = await query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'seller_addresses'
        );
      `);
      
      if (result.rows[0].exists) {
        console.log('   ✅ Таблица seller_addresses существует');
      } else {
        console.log('   ❌ Таблица seller_addresses не существует');
        console.log('   🔧 Создаем таблицу...');
        
        await query(`
          CREATE TABLE seller_addresses (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            address TEXT NOT NULL,
            lat DECIMAL(12, 8),
            lng DECIMAL(13, 8),
            is_active BOOLEAN DEFAULT true,
            display_order INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(seller_id, name)
          );
        `);
        
        await query(`
          CREATE INDEX idx_seller_addresses_seller_id ON seller_addresses(seller_id);
        `);
        
        console.log('   ✅ Таблица seller_addresses создана');
      }
    } catch (error) {
      console.log('   ❌ Ошибка при проверке seller_addresses:', error.message);
    }

    // 5. Проверяем поля геолокации в таблице users
    console.log('\n5. Проверка полей геолокации в таблице users:');
    try {
      const result = await query(`
        SELECT column_name FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name IN ('location_lat', 'location_lng', 'location_address')
        ORDER BY column_name;
      `);
      
      const existingColumns = result.rows.map(r => r.column_name);
      console.log('   📍 Существующие колонки геолокации:', existingColumns);
      
      if (!existingColumns.includes('location_lat')) {
        console.log('   🔧 Добавляем колонку location_lat...');
        await query('ALTER TABLE users ADD COLUMN location_lat DECIMAL(12, 8);');
        console.log('   ✅ Колонка location_lat добавлена');
      }
      
      if (!existingColumns.includes('location_lng')) {
        console.log('   🔧 Добавляем колонку location_lng...');
        await query('ALTER TABLE users ADD COLUMN location_lng DECIMAL(13, 8);');
        console.log('   ✅ Колонка location_lng добавлена');
      }
      
      if (!existingColumns.includes('location_address')) {
        console.log('   🔧 Добавляем колонку location_address...');
        await query('ALTER TABLE users ADD COLUMN location_address TEXT;');
        console.log('   ✅ Колонка location_address добавлена');
      }
      
      // Создаем индекс для геолокации
      try {
        await query(`
          CREATE INDEX IF NOT EXISTS idx_users_location ON users(location_lat, location_lng) WHERE role = 'seller';
        `);
        console.log('   ✅ Индекс геолокации создан');
      } catch (error) {
        console.log('   ℹ️ Индекс геолокации уже существует');
      }
      
    } catch (error) {
      console.log('   ❌ Ошибка при проверке полей геолокации:', error.message);
    }

    // 6. Создаем триггеры для обновления updated_at
    console.log('\n6. Создание триггеров для обновления updated_at:');
    try {
      await query(`
        CREATE OR REPLACE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = CURRENT_TIMESTAMP;
            RETURN NEW;
        END;
        $$ language 'plpgsql';
      `);
      console.log('   ✅ Функция update_updated_at_column создана');
      
      // Применяем триггеры к таблицам
      const tables = ['seller_category_settings', 'seller_schedule', 'seller_banners', 'seller_addresses'];
      
      for (const table of tables) {
        try {
          await query(`
            DROP TRIGGER IF EXISTS update_${table}_updated_at ON ${table};
            CREATE TRIGGER update_${table}_updated_at
                BEFORE UPDATE ON ${table}
                FOR EACH ROW
                EXECUTE FUNCTION update_updated_at_column();
          `);
          console.log(`   ✅ Триггер для ${table} создан`);
        } catch (error) {
          console.log(`   ℹ️ Триггер для ${table} уже существует`);
        }
      }
      
    } catch (error) {
      console.log('   ❌ Ошибка при создании триггеров:', error.message);
    }

    console.log('\n✅ Проверка и создание таблиц завершено!');
    console.log('\n📝 Что было проверено:');
    console.log('- seller_category_settings - настройки категорий');
    console.log('- seller_schedule - расписание работы');
    console.log('- seller_banners - баннеры магазина');
    console.log('- seller_addresses - адреса продавца');
    console.log('- Поля геолокации в таблице users');
    console.log('- Триггеры для обновления updated_at');

  } catch (error) {
    console.error('❌ Ошибка при проверке таблиц:', error);
  } finally {
    process.exit(0);
  }
}

checkSellerSettingsTables();
