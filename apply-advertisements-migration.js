const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');

async function applyAdvertisementsMigration() {
  let connection;
  
  try {
    console.log('🚀 Начинаю применение миграции для рекламных слайдов...');
    
    // Подключение к базе данных
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'arenda'
    });
    
    console.log('✅ Подключение к базе данных установлено');
    
    // Чтение SQL файла
    const migrationPath = path.join(__dirname, 'database', 'migrations', '020_create_advertisements_table.sql');
    const sqlContent = await fs.readFile(migrationPath, 'utf8');
    
    console.log('📖 SQL файл прочитан');
    
    // Разделение SQL на отдельные команды
    const commands = sqlContent
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));
    
    console.log(`🔧 Найдено ${commands.length} SQL команд для выполнения`);
    
    // Выполнение команд
    for (let i = 0; i < commands.length; i++) {
      const command = commands[i];
      if (command.trim()) {
        try {
          console.log(`📝 Выполняю команду ${i + 1}/${commands.length}...`);
          await connection.execute(command);
          console.log(`✅ Команда ${i + 1} выполнена успешно`);
        } catch (error) {
          if (error.code === 'ER_TABLE_EXISTS_ERROR') {
            console.log(`⚠️ Таблица уже существует, пропускаю команду ${i + 1}`);
          } else {
            console.error(`❌ Ошибка при выполнении команды ${i + 1}:`, error.message);
            throw error;
          }
        }
      }
    }
    
    console.log('🎉 Миграция рекламных слайдов успешно применена!');
    
    // Проверка созданной таблицы
    console.log('🔍 Проверяю созданную таблицу...');
    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM advertisements');
    console.log(`📊 В таблице advertisements: ${rows[0].count} записей`);
    
    // Показываем содержимое таблицы
    const [advertisements] = await connection.execute('SELECT * FROM advertisements ORDER BY sort_order');
    console.log('📋 Содержимое таблицы advertisements:');
    advertisements.forEach((ad, index) => {
      console.log(`  ${index + 1}. ${ad.title} - ${ad.description}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка при применении миграции:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Соединение с базой данных закрыто');
    }
  }
}

// Запуск миграции
applyAdvertisementsMigration().catch(console.error);
