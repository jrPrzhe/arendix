const { query } = require('./src/config/database');

async function checkDatabaseStructure() {
  try {
    console.log('🔍 Проверка структуры базы данных...\n');

    // Проверка таблицы users
    console.log('1️⃣ Проверка таблицы users...');
    const usersResult = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    console.log('Структура таблицы users:');
    usersResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });

    // Проверка данных в таблице users
    console.log('\n2️⃣ Проверка данных в таблице users...');
    const usersData = await query('SELECT id, email, role, email_verified FROM users LIMIT 5');
    console.log('Данные пользователей:');
    usersData.rows.forEach(user => {
      console.log(`  - ${user.email} (${user.role}) - verified: ${user.email_verified}`);
    });

    // Проверка таблицы categories
    console.log('\n3️⃣ Проверка таблицы categories...');
    const categoriesResult = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'categories' 
      ORDER BY ordinal_position
    `);
    
    console.log('Структура таблицы categories:');
    categoriesResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });

    // Проверка данных в таблице categories
    console.log('\n4️⃣ Проверка данных в таблице categories...');
    const categoriesData = await query('SELECT id, name, slug FROM categories LIMIT 5');
    console.log('Данные категорий:');
    categoriesData.rows.forEach(category => {
      console.log(`  - ${category.name} (${category.slug})`);
    });

    // Проверка таблицы products
    console.log('\n5️⃣ Проверка таблицы products...');
    const productsResult = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'products' 
      ORDER BY ordinal_position
    `);
    
    console.log('Структура таблицы products:');
    productsResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });

  } catch (error) {
    console.error('❌ Ошибка при проверке структуры БД:', error);
  }
}

checkDatabaseStructure(); 