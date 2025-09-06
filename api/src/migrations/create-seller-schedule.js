const { query } = require('../config/database');

async function createSellerScheduleTable() {
  try {
    console.log('📅 Создание таблицы seller_schedule...');

    // Создаем таблицу seller_schedule
    await query(`
      CREATE TABLE IF NOT EXISTS seller_schedule (
        id SERIAL PRIMARY KEY,
        seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
        is_working_day BOOLEAN DEFAULT true,
        open_time TIME DEFAULT '09:00',
        close_time TIME DEFAULT '18:00',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(seller_id, day_of_week)
      )
    `);

    console.log('✅ Таблица seller_schedule создана успешно');

    // Создаем индексы для оптимизации
    await query(`
      CREATE INDEX IF NOT EXISTS idx_seller_schedule_seller_id ON seller_schedule(seller_id)
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_seller_schedule_day ON seller_schedule(day_of_week)
    `);

    console.log('✅ Индексы для seller_schedule созданы');

  } catch (error) {
    console.error('❌ Ошибка создания таблицы seller_schedule:', error);
    throw error;
  }
}

async function seedDefaultSchedule() {
  try {
    console.log('🌱 Создание расписания по умолчанию...');

    // Получаем всех продавцов
    const sellersResult = await query(`
      SELECT id FROM users WHERE role = 'seller'
    `);

    if (sellersResult.rows.length === 0) {
      console.log('⚠️ Продавцы не найдены, пропускаем создание расписания');
      return;
    }

    // Создаем расписание по умолчанию для каждого продавца
    for (const seller of sellersResult.rows) {
      const scheduleData = [
        // Воскресенье (0) - выходной
        [seller.id, 0, false, '09:00', '18:00'],
        // Понедельник (1) - рабочий день
        [seller.id, 1, true, '09:00', '18:00'],
        // Вторник (2) - рабочий день
        [seller.id, 2, true, '09:00', '18:00'],
        // Среда (3) - рабочий день
        [seller.id, 3, true, '09:00', '18:00'],
        // Четверг (4) - рабочий день
        [seller.id, 4, true, '09:00', '18:00'],
        // Пятница (5) - рабочий день
        [seller.id, 5, true, '09:00', '18:00'],
        // Суббота (6) - рабочий день
        [seller.id, 6, true, '09:00', '18:00']
      ];

      for (const [sellerId, dayOfWeek, isWorkingDay, openTime, closeTime] of scheduleData) {
        await query(`
          INSERT INTO seller_schedule (seller_id, day_of_week, is_working_day, open_time, close_time)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (seller_id, day_of_week) DO NOTHING
        `, [sellerId, dayOfWeek, isWorkingDay, openTime, closeTime]);
      }
    }

    console.log(`✅ Расписание по умолчанию создано для ${sellersResult.rows.length} продавцов`);

  } catch (error) {
    console.error('❌ Ошибка создания расписания по умолчанию:', error);
    throw error;
  }
}

async function runMigration() {
  try {
    await createSellerScheduleTable();
    await seedDefaultSchedule();
    console.log('🎉 Миграция seller_schedule завершена успешно');
  } catch (error) {
    console.error('❌ Миграция seller_schedule завершилась с ошибкой:', error);
    process.exit(1);
  }
}

// Запускаем миграцию, если файл выполняется напрямую
if (require.main === module) {
  runMigration();
}

module.exports = { createSellerScheduleTable, seedDefaultSchedule };













