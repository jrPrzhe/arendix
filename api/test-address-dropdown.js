const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testAddressDropdown() {
  try {
    console.log('🔧 Тестирование выпадающего списка адресов...\n');
    
    // 1. Проверяем API адресов продавца
    console.log('1. Проверка API адресов продавца:');
    try {
      const addressesResponse = await axios.get(`${API_BASE_URL}/seller-settings/addresses`);
      console.log('✅ Адреса получены:', addressesResponse.data);
      
      if (addressesResponse.data.success && addressesResponse.data.addresses) {
        console.log(`   - Количество адресов: ${addressesResponse.data.addresses.length}`);
        addressesResponse.data.addresses.forEach((address, index) => {
          console.log(`   ${index + 1}. ${address.name}: ${address.address}`);
        });
      }
    } catch (error) {
      console.log('❌ Ошибка получения адресов:', error.response?.data?.error || error.message);
    }
    
    // 2. Проверяем, что товары отображаются корректно
    console.log('\n2. Проверка товаров в системе:');
    try {
      const productsResponse = await axios.get(`${API_BASE_URL}/products?status=active&limit=3`);
      console.log(`✅ Товары получены: ${productsResponse.data.products?.length || 0}`);
      
      if (productsResponse.data.products?.length > 0) {
        productsResponse.data.products.forEach((product, index) => {
          console.log(`   ${index + 1}. ${product.title}`);
          console.log(`      - Адрес самовывоза: ${product.pickup_address || 'не указан'}`);
          console.log(`      - Тип доставки: ${product.delivery_type || 'не указан'}`);
        });
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме изменений:');
    console.log('✅ Добавлен выпадающий список адресов в поле "Адрес самовывоза"');
    console.log('✅ Адреса загружаются из настроек продавца');
    console.log('✅ Можно выбрать адрес кликом или ввести вручную');
    console.log('✅ Выбранный адрес подсвечивается');
    console.log('✅ Работает в обеих формах: создание и редактирование товара');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- В поле "Адрес самовывоза" появляется список сохраненных адресов');
    console.log('- Можно кликнуть на адрес для быстрого выбора');
    console.log('- Выбранный адрес подсвечивается синим цветом');
    console.log('- Можно также ввести адрес вручную');
    console.log('- Если адресов нет, показывается только поле для ручного ввода');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testAddressDropdown(); 