const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');

async function applyAdvertisementsMigration() {
  let connection;
  
  try {
    console.log('🚀 Начинаю применение миграции для рекламных слайдов...');
    
    // Попробуем разные варианты подключения
    const connectionOptions = [
      // Вариант 1: Стандартные настройки XAMPP/WAMP
      {
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'arenda'
      },
      // Вариант 2: С паролем root
      {
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: 'root',
        database: 'arenda'
      },
      // Вариант 3: С паролем admin
      {
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: 'admin',
        database: 'arenda'
      },
      // Вариант 4: Без указания базы данных
      {
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: ''
      }
    ];

    let connected = false;
    
    for (const options of connectionOptions) {
      try {
        console.log(`🔌 Пробую подключиться с настройками: ${options.user}@${options.host}:${options.port}`);
        
        if (options.database) {
          connection = await mysql.createConnection(options);
        } else {
          connection = await mysql.createConnection({
            host: options.host,
            port: options.port,
            user: options.user,
            password: options.password
          });
          
          // Создаем базу данных, если её нет
          await connection.execute('CREATE DATABASE IF NOT EXISTS arenda');
          await connection.execute('USE arenda');
        }
        
        console.log('✅ Подключение к базе данных установлено');
        connected = true;
        break;
        
      } catch (error) {
        console.log(`❌ Не удалось подключиться: ${error.message}`);
        continue;
      }
    }

    if (!connected) {
      console.log('\n❌ Не удалось подключиться к базе данных');
      console.log('\n📝 Попробуйте один из вариантов:');
      console.log('1. Запустите XAMPP/WAMP и убедитесь, что MySQL работает');
      console.log('2. Проверьте пароль для пользователя root');
      console.log('3. Создайте базу данных arenda вручную');
      console.log('4. Или выполните SQL команды вручную через phpMyAdmin');
      return;
    }
    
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
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n🔐 Проблема с доступом к MySQL:');
      console.log('1. Убедитесь, что MySQL сервер запущен');
      console.log('2. Проверьте пароль для пользователя root');
      console.log('3. Попробуйте выполнить SQL команды вручную');
    }
    
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Соединение с базой данных закрыто');
    }
  }
}

// Запуск миграции
applyAdvertisementsMigration().catch(console.error);
