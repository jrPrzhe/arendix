const fs = require('fs');
const path = require('path');

async function applyAdvertisementsMigration() {
  try {
    console.log('🚀 Начинаю применение миграции для рекламных слайдов...');
    
    // Чтение SQL файла
    const migrationPath = path.join(__dirname, 'database', 'migrations', '020_create_advertisements_table.sql');
    
    if (!fs.existsSync(migrationPath)) {
      console.error('❌ Файл миграции не найден:', migrationPath);
      return;
    }
    
    const sqlContent = fs.readFileSync(migrationPath, 'utf8');
    console.log('📖 SQL файл прочитан');
    
    // Разделение SQL на отдельные команды
    const commands = sqlContent
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));
    
    console.log(`🔧 Найдено ${commands.length} SQL команд для выполнения`);
    
    console.log('\n📋 SQL команды для выполнения:');
    commands.forEach((command, index) => {
      console.log(`  ${index + 1}. ${command.substring(0, 100)}...`);
    });
    
    console.log('\n✅ Миграция готова к применению!');
    console.log('\n📝 Инструкции:');
    console.log('1. Скопируйте содержимое файла database/migrations/020_create_advertisements_table.sql');
    console.log('2. Выполните SQL команды в вашей базе данных MySQL');
    console.log('3. Или используйте phpMyAdmin/другой MySQL клиент');
    
    console.log('\n🔍 Проверка после выполнения:');
    console.log('SELECT COUNT(*) as count FROM advertisements;');
    console.log('SELECT * FROM advertisements ORDER BY sort_order;');
    
  } catch (error) {
    console.error('❌ Ошибка при чтении миграции:', error);
  }
}

// Запуск миграции
applyAdvertisementsMigration().catch(console.error);
