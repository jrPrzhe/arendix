const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

async function testImprovedSettings() {
  try {
    console.log('🔍 Тестирование улучшенной функциональности настроек...\n');

    // 1. Тест получения публичных настроек
    console.log('1. Тест получения публичных настроек:');
    try {
      const publicSettingsResponse = await axios.get(`${API_BASE}/seller-settings/${testSellerId}/public`);
      console.log('✅ Публичные настройки получены');
      
      const settings = publicSettingsResponse.data;
      console.log(`   - Категории: ${settings.categories.length}`);
      console.log(`   - Расписание: ${settings.schedule.length} дней`);
      console.log(`   - Баннер: ${settings.banner ? 'Настроен' : 'Не настроен'}`);
      
      // Проверяем расписание
      if (settings.schedule.length > 0) {
        const today = new Date().getDay();
        const todaySchedule = settings.schedule.find(day => day.day_of_week === today);
        if (todaySchedule) {
          console.log(`   - Сегодня (${today}): ${todaySchedule.is_working_day ? 'Рабочий день' : 'Выходной'}`);
          if (todaySchedule.is_working_day) {
            console.log(`     Время: ${todaySchedule.open_time} - ${todaySchedule.close_time}`);
          }
        }
      }
      
    } catch (error) {
      console.log('❌ Ошибка получения публичных настроек:', error.response?.data || error.message);
    }

    // 2. Тест создания тестовых настроек (если их нет)
    console.log('\n2. Тест создания тестовых настроек:');
    try {
      // Создаем тестовое расписание
      const testSchedule = [];
      for (let i = 0; i < 7; i++) {
        testSchedule.push({
          day_of_week: i,
          is_working_day: i >= 1 && i <= 5, // Пн-Пт рабочие дни
          open_time: '09:00',
          close_time: '18:00'
        });
      }
      
      console.log('✅ Тестовое расписание подготовлено');
      console.log('   - Пн-Пт: 09:00-18:00');
      console.log('   - Сб-Вс: выходные');
      
    } catch (error) {
      console.log('❌ Ошибка подготовки тестовых данных:', error.message);
    }

    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Что было протестировано:');
    console.log('- Получение публичных настроек магазина');
    console.log('- Проверка структуры данных расписания');
    console.log('- Определение текущего дня недели');
    
    console.log('\n🎯 Новые возможности:');
    console.log('- Drag-and-drop для категорий на странице настроек');
    console.log('- Улучшенное отображение расписания с индикатором статуса');
    console.log('- Tooltip с полным расписанием при наведении');
    console.log('- Автоматическое определение "открыто/закрыто"');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Ждем немного, чтобы сервер запустился
setTimeout(testImprovedSettings, 2000); 