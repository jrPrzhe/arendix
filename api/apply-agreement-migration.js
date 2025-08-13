const { query } = require('./src/config/database');
const fs = require('fs');
const path = require('path');

async function applyAgreementMigration() {
  try {
    console.log('🚀 Применение миграции соглашений...');
    
    // Читаем SQL файл миграции
    const migrationPath = path.join(__dirname, '../database/migrations/add_agreement_fields.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📋 Применяю SQL миграцию...');
    
    // Разбиваем SQL на отдельные команды
    const commands = migrationSQL
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));
    
    for (const command of commands) {
      if (command.trim()) {
        try {
          await query(command);
          console.log('✅ Команда выполнена:', command.substring(0, 50) + '...');
        } catch (error) {
          console.error('❌ Ошибка выполнения команды:', error.message);
          console.error('Команда:', command);
        }
      }
    }
    
    console.log('✅ Миграция соглашений применена успешно!');
    
    // Проверяем, что поля добавлены
    const checkResult = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' 
      AND column_name IN ('client_agreement_accepted', 'seller_agreement_accepted')
      ORDER BY column_name
    `);
    
    console.log('📊 Проверка добавленных полей:');
    checkResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });
    
    // Проверяем функции
    const functionResult = await query(`
      SELECT routine_name 
      FROM information_schema.routines 
      WHERE routine_name IN ('check_agreement_ready', 'get_agreement_status')
      AND routine_type = 'FUNCTION'
    `);
    
    console.log('🔧 Проверка созданных функций:');
    functionResult.rows.forEach(row => {
      console.log(`  - ${row.routine_name}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка применения миграции:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Запускаем миграцию
applyAgreementMigration();
