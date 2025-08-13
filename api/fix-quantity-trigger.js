const { runFixQuantityTriggerMigrations } = require('./src/migrations/fix-quantity-trigger');

// Запускаем миграции для исправления триггера
const main = async () => {
  try {
    console.log('🚀 Запуск исправления триггера управления количеством товара...');
    
    await runFixQuantityTriggerMigrations();
    
    console.log('✅ Триггер управления количеством успешно исправлен!');
    console.log('🔄 Теперь продавцы смогут подтверждать бронирования без ошибок базы данных.');
    
  } catch (error) {
    console.error('❌ Ошибка при исправлении триггера:', error);
    process.exit(1);
  }
};

// Запускаем скрипт
main();
