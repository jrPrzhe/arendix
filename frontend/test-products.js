const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testProducts() {
  try {
    console.log('🔍 Тестируем API товаров...');
    
    // Тест 1: Получить все товары
    console.log('\n1. Получаем все товары:');
    const allProductsResponse = await axios.get(`${API_URL}/products`);
    console.log('Статус:', allProductsResponse.status);
    console.log('Данные:', allProductsResponse.data);
    
    // Тест 2: Получить товары продавца
    console.log('\n2. Получаем товары продавца (seller_id = 4@mail.ru):');
    const sellerProductsResponse = await axios.get(`${API_URL}/products?seller_id=4@mail.ru&status=active`);
    console.log('Статус:', sellerProductsResponse.status);
    console.log('Данные:', sellerProductsResponse.data);
    
    // Тест 3: Получить товары через seller API
    console.log('\n3. Получаем товары через seller API:');
    const sellerAPIResponse = await axios.get(`${API_URL}/seller/products`);
    console.log('Статус:', sellerAPIResponse.status);
    console.log('Данные:', sellerAPIResponse.data);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testProducts(); 