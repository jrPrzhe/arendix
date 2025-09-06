const { distributeBannersToSellers } = require('./distribute-banners-to-sellers');
const { assignStoreNames } = require('./assign-store-names');

async function setupSellersData() {
  try {
    console.log('🚀 Начинаем настройку данных продавцов...\n');
    console.log('=' .repeat(60));
    
    // Шаг 1: Присваиваем названия магазинам
    console.log('📝 ШАГ 1: Присвоение названий магазинам');
    console.log('=' .repeat(60));
    await assignStoreNames();
    
    console.log('\n' + '=' .repeat(60));
    console.log('🎨 ШАГ 2: Распределение банеров по продавцам');
    console.log('=' .repeat(60));
    await distributeBannersToSellers();
    
    console.log('\n' + '=' .repeat(60));
    console.log('🎉 ВСЕ ЗАДАЧИ ВЫПОЛНЕНЫ УСПЕШНО!');
    console.log('=' .repeat(60));
    console.log('✅ Названия магазинов обновлены');
    console.log('✅ Банеры распределены по продавцам');
    console.log('🛒 Теперь все продавцы имеют тематические названия и красивые банеры!');
    
  } catch (error) {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА в основном процессе:', error.message);
    console.error('Стек ошибки:', error.stack);
    process.exit(1);
  }
}

// Запуск основного процесса
if (require.main === module) {
  setupSellersData()
    .then(() => {
      console.log('\n🏁 Процесс настройки завершен успешно!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Фатальная ошибка:', error.message);
      process.exit(1);
    });
}

