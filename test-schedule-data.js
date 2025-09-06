const axios = require('axios');

async function testScheduleData() {
  try {
    console.log('🔍 Проверка данных расписания...\n');
    
    // Получаем список продавцов
    const response = await axios.get('http://localhost:3001/api/seller/list');
    
    if (response.data.success && response.data.sellers.length > 0) {
      const seller = response.data.sellers[0]; // Берем первого продавца
      
      console.log('📋 Данные продавца:');
      console.log(`ID: ${seller.id}`);
      console.log(`Имя: ${seller.first_name} ${seller.last_name}`);
      console.log(`Расписание: ${seller.schedule ? 'Есть' : 'Нет'}`);
      
      if (seller.schedule) {
        console.log('\n📅 Структура расписания:');
        try {
          const schedule = JSON.parse(seller.schedule);
          console.log('Тип данных:', typeof schedule);
          console.log('Ключи:', Object.keys(schedule));
          
          const now = new Date();
          const currentDay = now.getDay();
          console.log(`\n🕐 Текущее время: ${now.toLocaleString()}`);
          console.log(`📅 Текущий день недели: ${currentDay} (0=воскресенье, 1=понедельник)`);
          
          if (schedule[currentDay]) {
            const todaySchedule = schedule[currentDay];
            console.log('\n📋 Расписание на сегодня:');
            console.log('Данные:', JSON.stringify(todaySchedule, null, 2));
            
            // Тестируем логику HomePage
            console.log('\n🧪 Тест логики HomePage:');
            const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
            console.log(`Текущее время (строка): ${currentTime}`);
            
            if (todaySchedule.is_open) {
              console.log(`Время открытия: ${todaySchedule.open_time}`);
              console.log(`Время закрытия: ${todaySchedule.close_time}`);
              
              const isOpen = currentTime >= todaySchedule.open_time && currentTime <= todaySchedule.close_time;
              console.log(`Результат сравнения: ${isOpen ? 'ОТКРЫТО' : 'ЗАКРЫТО'}`);
            } else {
              console.log('Магазин не работает сегодня');
            }
          } else {
            console.log('Нет расписания на сегодня');
          }
          
        } catch (parseError) {
          console.log('❌ Ошибка парсинга расписания:', parseError.message);
        }
      }
    } else {
      console.log('❌ Нет данных продавцов');
    }
    
  } catch (error) {
    console.log('❌ Ошибка:', error.message);
  }
}

testScheduleData();













