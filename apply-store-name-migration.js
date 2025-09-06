const { query } = require('./api/src/config/database');

async function applyStoreNameMigration() {
  try {
    console.log('🚀 Начало применения миграции для добавления поля store_name...\n');

    // 1. Добавляем поле store_name
    console.log('1️⃣ Добавление поля store_name в таблицу users...');
    await query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS store_name VARCHAR(255)
    `);
    console.log('✅ Поле store_name добавлено');

    // 1.1. Добавляем поле store_verified
    console.log('1️⃣.1️⃣ Добавление поля store_verified в таблицу users...');
    await query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS store_verified BOOLEAN DEFAULT FALSE
    `);
    console.log('✅ Поле store_verified добавлено');

    // 2. Создаем индекс
    console.log('\n2️⃣ Создание индекса для store_name...');
    try {
      await query(`
        CREATE INDEX IF NOT EXISTS idx_users_store_name ON users(store_name)
      `);
      console.log('✅ Индекс создан');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Индекс уже существует');
      } else {
        throw error;
      }
    }

    // 2.1. Создаем индекс для store_verified
    console.log('\n2️⃣.1️⃣ Создание индекса для store_verified...');
    try {
      await query(`
        CREATE INDEX IF NOT EXISTS idx_users_store_verified ON users(store_verified)
      `);
      console.log('✅ Индекс создан');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Индекс уже существует');
      } else {
        throw error;
      }
    }

    // 3. Добавляем комментарий
    console.log('\n3️⃣ Добавление комментария к полю...');
    try {
      await query(`
        COMMENT ON COLUMN users.store_name IS 'Название магазина (обязательно для продавцов)'
      `);
      console.log('✅ Комментарий добавлен');
    } catch (error) {
      console.log('ℹ️ Комментарий не добавлен (возможно, не поддерживается)');
    }

    // 3.1. Добавляем комментарий к полю store_verified
    console.log('\n3️⃣.1️⃣ Добавление комментария к полю store_verified...');
    try {
      await query(`
        COMMENT ON COLUMN users.store_verified IS 'Верификация магазина (проверка с ЕГРН)'
      `);
      console.log('✅ Комментарий добавлен');
    } catch (error) {
      console.log('ℹ️ Комментарий не добавлен (возможно, не поддерживается)');
    }

    // 4. Обновляем существующих продавцов
    console.log('\n4️⃣ Обновление существующих продавцов...');
    const updateResult = await query(`
      UPDATE users 
      SET store_name = CONCAT(first_name, ' ', last_name) 
      WHERE role = 'seller' AND (store_name IS NULL OR store_name = '')
    `);
    console.log(`✅ Обновлено ${updateResult.rowCount} продавцов`);

    // 5. Добавляем ограничение
    console.log('\n5️⃣ Добавление ограничения для продавцов...');
    try {
      await query(`
        ALTER TABLE users 
        ADD CONSTRAINT check_seller_store_name 
        CHECK (
          (role = 'seller' AND store_name IS NOT NULL AND LENGTH(TRIM(store_name)) > 0) OR 
          (role != 'seller')
        )
      `);
      console.log('✅ Ограничение добавлено');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️ Ограничение уже существует');
      } else {
        console.log('⚠️ Ограничение не добавлено:', error.message);
      }
    }

    // 6. Проверяем результат
    console.log('\n6️⃣ Проверка результата...');
    const sellersResult = await query(`
      SELECT 
        COUNT(*) as total_sellers,
        COUNT(CASE WHEN store_name IS NOT NULL AND LENGTH(TRIM(store_name)) > 0 THEN 1 END) as with_store_name,
        COUNT(CASE WHEN store_name IS NULL OR LENGTH(TRIM(store_name)) = 0 THEN 1 END) as without_store_name
      FROM users 
      WHERE role = 'seller'
    `);

    const stats = sellersResult.rows[0];
    console.log(`📊 Статистика продавцов:`);
    console.log(`   Всего продавцов: ${stats.total_sellers}`);
    console.log(`   С названием магазина: ${stats.with_store_name}`);
    console.log(`   Без названия магазина: ${stats.without_store_name}`);

    if (stats.without_store_name > 0) {
      console.log('\n⚠️ ВНИМАНИЕ: Есть продавцы без названия магазина!');
      const problemSellers = await query(`
        SELECT id, email, first_name, last_name, store_name
        FROM users 
        WHERE role = 'seller' AND (store_name IS NULL OR LENGTH(TRIM(store_name)) = 0)
        LIMIT 5
      `);
      
      console.log('Примеры проблемных записей:');
      problemSellers.rows.forEach((seller, index) => {
        console.log(`   ${index + 1}. ${seller.email} - ${seller.first_name} ${seller.last_name} (store_name: ${seller.store_name || 'NULL'})`);
      });
    }

    console.log('\n🎉 Миграция успешно применена!');
    console.log('\n📝 Следующие шаги:');
    console.log('   1. Перезапустите сервер');
    console.log('   2. Проверьте работу регистрации продавцов');
    console.log('   3. Убедитесь, что везде отображается название магазина вместо ФИО');

  } catch (error) {
    console.error('❌ Ошибка применения миграции:', error);
    process.exit(1);
  }
}

// Запускаем миграцию
applyStoreNameMigration();
