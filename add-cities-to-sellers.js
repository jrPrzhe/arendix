const { Pool } = require('pg');
require('dotenv').config();

async function addCitiesToSellers() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🏙️ Добавление городов к существующим магазинам...\n');

    // Получаем ID городов
    const citiesResult = await pool.query(`
      SELECT id, name FROM cities 
      WHERE name IN ('Москва', 'Санкт-Петербург', 'Иркутск')
      ORDER BY name
    `);

    const cities = citiesResult.rows;
    console.log('📋 Найдены города:');
    cities.forEach(city => {
      console.log(`  - ${city.name} (ID: ${city.id})`);
    });

    if (cities.length === 0) {
      console.log('❌ Города не найдены в базе данных!');
      return;
    }

    // Получаем всех продавцов без города
    const sellersResult = await pool.query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.store_name,
        u.email,
        sss.city_id
      FROM users u
      LEFT JOIN seller_store_settings sss ON u.id = sss.seller_id
      WHERE u.role = 'seller' 
      AND u.status = 'active'
      AND sss.city_id IS NULL
      ORDER BY u.created_at DESC
    `);

    console.log(`\n📊 Найдено продавцов без города: ${sellersResult.rows.length}`);

    if (sellersResult.rows.length === 0) {
      console.log('✅ Все продавцы уже имеют города!');
      return;
    }

    // Распределяем города между продавцами
    let updatedCount = 0;
    for (let i = 0; i < sellersResult.rows.length; i++) {
      const seller = sellersResult.rows[i];
      const cityIndex = i % cities.length;
      const city = cities[cityIndex];

      try {
        // Проверяем, есть ли уже запись настроек
        const existingSettings = await pool.query(`
          SELECT id FROM seller_store_settings WHERE seller_id = $1
        `, [seller.id]);

        if (existingSettings.rows.length > 0) {
          // Обновляем существующую запись
          await pool.query(`
            UPDATE seller_store_settings 
            SET city_id = $1, updated_at = NOW()
            WHERE seller_id = $2
          `, [city.id, seller.id]);
        } else {
          // Создаем новую запись
          await pool.query(`
            INSERT INTO seller_store_settings (seller_id, city_id)
            VALUES ($1, $2)
          `, [seller.id, city.id]);
        }

        console.log(`✅ ${seller.store_name || `${seller.first_name} ${seller.last_name}`} → ${city.name}`);
        updatedCount++;

      } catch (error) {
        console.error(`❌ Ошибка обновления продавца ${seller.id}:`, error.message);
      }
    }

    console.log(`\n🎉 Обновлено продавцов: ${updatedCount}`);

    // Проверяем результат
    const finalCheck = await pool.query(`
      SELECT 
        COUNT(*) as total_sellers,
        COUNT(sss.city_id) as sellers_with_city
      FROM users u
      LEFT JOIN seller_store_settings sss ON u.id = sss.seller_id
      WHERE u.role = 'seller' AND u.status = 'active'
    `);

    const stats = finalCheck.rows[0];
    console.log(`\n📈 Итоговая статистика:`);
    console.log(`  Всего продавцов: ${stats.total_sellers}`);
    console.log(`  С городом: ${stats.sellers_with_city}`);
    console.log(`  Без города: ${stats.total_sellers - stats.sellers_with_city}`);

  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

// Запускаем скрипт
addCitiesToSellers();
