const { Client } = require('pg');

const config = {
  host: 'localhost',
  port: 5433,
  database: 'arenda_platform',
  user: 'postgres',
  password: 'admin'
};

async function checkTables() {
  const client = new Client(config);
  
  try {
    console.log('🔌 Подключение к базе данных...');
    await client.connect();
    console.log('✅ Подключение успешно установлено');

    // Проверяем существующие таблицы
    console.log('🔍 Проверка существующих таблиц...');
    
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name LIKE 'telegram_%'
      ORDER BY table_name
    `);
    
    console.log('📊 Существующие таблицы:');
    if (tables.rows.length === 0) {
      console.log('  - Таблиц Telegram не найдено');
    } else {
      tables.rows.forEach(row => {
        console.log(`  - ${row.table_name}`);
      });
    }

    // Проверяем структуру каждой таблицы
    for (const table of tables.rows) {
      console.log(`\n🔍 Структура таблицы ${table.table_name}:`);
      
      const columns = await client.query(`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = '${table.table_name}'
        ORDER BY ordinal_position
      `);
      
      columns.rows.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? 'NOT NULL' : ''} ${col.column_default ? `DEFAULT ${col.column_default}` : ''}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Ошибка при проверке таблиц:', error);
  } finally {
    await client.end();
    console.log('🔌 Соединение с базой данных закрыто');
  }
}

checkTables().catch(console.error);
