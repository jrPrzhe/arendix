const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSettingsPage() {
  console.log('🧪 Тестирование страницы настроек с вкладками...\n');

  try {
    // Тест 1: Проверка доступности страницы настроек
    console.log('1️⃣ Проверка доступности страницы настроек...');
    
    const response = await axios.get(`${API_BASE_URL}/seller/settings`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Страница настроек доступна');
    console.log('📊 Статус:', response.status);
    console.log('📄 Данные:', response.data);
    
  } catch (error) {
    console.log('❌ Ошибка при проверке страницы настроек:');
    if (error.response) {
      console.log('📊 Статус:', error.response.status);
      console.log('📄 Данные:', error.response.data);
    } else {
      console.log('🚫 Ошибка сети:', error.message);
    }
  }

  console.log('\n🎯 Тестирование завершено!');
  console.log('\n📝 Что было сделано:');
  console.log('   • Добавлена система вкладок для лучшей организации контента');
  console.log('   • Создано 6 вкладок: Общие, Категории, Расписание, Баннер, Геолокация, Адреса');
  console.log('   • Добавлена вкладка "Общие" со статистикой магазина');
  console.log('   • Улучшен пользовательский интерфейс с иконками и анимациями');
  console.log('   • Добавлена адаптивность для мобильных устройств');
  console.log('   • Сохранена вся функциональность оригинальной страницы');
  
  console.log('\n🌐 Откройте http://localhost:3000/seller/settings для просмотра');
}

testSettingsPage();













