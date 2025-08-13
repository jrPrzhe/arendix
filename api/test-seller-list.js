const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSellerList() {
  try {
    console.log('🔧 Тестирование маршрута /seller/list...\n');
    
    // Тестируем получение списка продавцов
    console.log('📋 Получение списка продавцов...');
    const response = await axios.get(`${API_BASE_URL}/seller/list`);
    
    console.log('Статус ответа:', response.status);
    console.log('Успех:', response.data.success);
    
    if (response.data.success) {
      const sellers = response.data.sellers;
      console.log(`✅ Найдено продавцов: ${sellers.length}`);
      
      if (sellers.length > 0) {
        console.log('\n📊 Первые 5 продавцов:');
        sellers.slice(0, 5).forEach((seller, index) => {
          console.log(`\n${index + 1}. ${seller.first_name} ${seller.last_name}`);
          console.log(`   ID: ${seller.id}`);
          console.log(`   Email: ${seller.email}`);
          console.log(`   Рейтинг: ${seller.rating || 0}`);
          console.log(`   Активных товаров: ${seller.products_count || 0}`);
          console.log(`   Завершенных заказов: ${seller.completed_orders || 0}`);
        });
        
        // Проверяем, есть ли наш проблемный продавец
        const problemSeller = sellers.find(s => s.email === 'topbloggirs@gmail.com');
        if (problemSeller) {
          console.log('\n✅ Продавец topbloggirs@gmail.com найден в списке!');
          console.log(`   ID: ${problemSeller.id}`);
          console.log(`   Активных товаров: ${problemSeller.products_count}`);
        } else {
          console.log('\n❌ Продавец topbloggirs@gmail.com НЕ найден в списке!');
        }
      } else {
        console.log('❌ Список продавцов пуст');
      }
      
      console.log('\n📄 Пагинация:', response.data.pagination);
      
    } else {
      console.log('❌ API вернул ошибку:', response.data.error);
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testSellerList();
