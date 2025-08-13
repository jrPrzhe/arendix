const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSellerPagination() {
  try {
    console.log('🔧 Тестирование пагинации для /seller/list...\n');
    
    // Получаем общее количество продавцов
    const firstPageResponse = await axios.get(`${API_BASE_URL}/seller/list?limit=1000`);
    
    if (!firstPageResponse.data.success) {
      console.log('❌ Ошибка получения данных:', firstPageResponse.data.error);
      return;
    }
    
    const totalSellers = firstPageResponse.data.pagination.total;
    const limit = 12;
    const totalPages = Math.ceil(totalSellers / limit);
    
    console.log(`📊 Общая статистика:`);
    console.log(`   Всего продавцов: ${totalSellers}`);
    console.log(`   Лимит на страницу: ${limit}`);
    console.log(`   Всего страниц: ${totalPages}`);
    
    // Ищем нашего продавца на всех страницах
    console.log('\n🔍 Поиск продавца topbloggirs@gmail.com по страницам...');
    
    let foundSeller = null;
    let foundPage = 0;
    
    for (let page = 1; page <= totalPages; page++) {
      console.log(`\n📄 Проверяем страницу ${page}...`);
      
      try {
        const response = await axios.get(`${API_BASE_URL}/seller/list?page=${page}&limit=${limit}`);
        
        if (response.data.success) {
          const sellers = response.data.sellers;
          console.log(`   Продавцов на странице: ${sellers.length}`);
          
          // Ищем нашего продавца
          const seller = sellers.find(s => s.email === 'topbloggirs@gmail.com');
          if (seller) {
            foundSeller = seller;
            foundPage = page;
            console.log(`   ✅ НАЙДЕН на странице ${page}!`);
            console.log(`      ID: ${seller.id}`);
            console.log(`      Имя: ${seller.first_name} ${seller.last_name}`);
            console.log(`      Активных товаров: ${seller.products_count}`);
            console.log(`      Рейтинг: ${seller.rating}`);
            break;
          } else {
            console.log(`   ❌ Не найден на странице ${page}`);
          }
        } else {
          console.log(`   ❌ Ошибка страницы ${page}:`, response.data.error);
        }
      } catch (error) {
        console.log(`   ❌ Ошибка запроса страницы ${page}:`, error.message);
      }
    }
    
    if (foundSeller) {
      console.log(`\n🎯 РЕЗУЛЬТАТ: Продавец найден на странице ${foundPage}`);
      console.log(`   Это объясняет, почему он не отображается на главной странице (показывается только первая страница)`);
    } else {
      console.log('\n❌ Продавец не найден ни на одной странице!');
    }
    
    // Проверяем сортировку
    console.log('\n📊 Анализ сортировки...');
    const allSellers = firstPageResponse.data.sellers;
    
    // Группируем продавцов по рейтингу
    const sellersByRating = {};
    allSellers.forEach(seller => {
      const rating = seller.rating || 0;
      if (!sellersByRating[rating]) {
        sellersByRating[rating] = [];
      }
      sellersByRating[rating].push(seller);
    });
    
    console.log('Продавцы по рейтингу:');
    Object.keys(sellersByRating)
      .sort((a, b) => parseFloat(b) - parseFloat(a))
      .forEach(rating => {
        const sellers = sellersByRating[rating];
        console.log(`   Рейтинг ${rating}: ${sellers.length} продавцов`);
        sellers.forEach(seller => {
          const marker = seller.email === 'topbloggirs@gmail.com' ? ' 🔍' : '';
          console.log(`     - ${seller.first_name} ${seller.last_name} (${seller.email})${marker}`);
        });
      });
    
    console.log('\n✅ Тестирование пагинации завершено');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testSellerPagination();
