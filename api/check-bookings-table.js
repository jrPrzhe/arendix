const { query } = require('./src/config/database');

async function checkBookingsTable() {
  try {
    console.log('🔍 Проверка структуры таблицы bookings...\n');

    // 1. Проверяем существование таблицы
    console.log('1️⃣ Проверка существования таблицы bookings...');
    const tableExists = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'bookings'
      );
    `);

    if (tableExists.rows[0].exists) {
      console.log('✅ Таблица bookings существует');
    } else {
      console.log('❌ Таблица bookings не существует');
      return;
    }

    // 2. Проверяем структуру таблицы
    console.log('\n2️⃣ Структура таблицы bookings:');
    const structure = await query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'bookings'
      ORDER BY ordinal_position
    `);

    structure.rows.forEach(row => {
      console.log(`   ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });

    // 3. Проверяем типы ENUM
    console.log('\n3️⃣ Проверка типов ENUM:');
    const enumTypes = await query(`
      SELECT t.typname, e.enumlabel
      FROM pg_type t
      JOIN pg_enum e ON t.oid = e.enumtypid
      WHERE t.typname LIKE '%booking%'
      ORDER BY t.typname, e.enumsortorder
    `);

    if (enumTypes.rows.length > 0) {
      console.log('📋 Найденные типы ENUM:');
      enumTypes.rows.forEach(row => {
        console.log(`   ${row.typname}: ${row.enumlabel}`);
      });
    } else {
      console.log('❌ Типы ENUM для бронирований не найдены');
    }

    // 4. Проверяем данные в таблице
    console.log('\n4️⃣ Данные в таблице bookings:');
    const data = await query(`
      SELECT id, status, created_at
      FROM bookings
      LIMIT 5
    `);

    if (data.rows.length > 0) {
      console.log('📋 Найдено записей:', data.rows.length);
      data.rows.forEach((row, index) => {
        console.log(`   ${index + 1}. ID: ${row.id}, Status: ${row.status}, Created: ${row.created_at}`);
      });
    } else {
      console.log('📋 Таблица пуста');
    }

  } catch (error) {
    console.error('❌ Ошибка проверки:', error);
  }
}

checkBookingsTable(); 