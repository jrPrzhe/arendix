const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function debugBookingOwnership() {
  try {
    console.log('🔍 Отладка проблемы с владельцем бронирования...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `debug-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Debug',
      last_name: 'Client',
      role: 'client'
    });

    // 2. Логин клиента
    const clientLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: clientEmail,
      password: 'password123'
    });
    const clientToken = clientLoginResponse.data.token;

    // 3. Регистрация продавца
    console.log('2️⃣ Регистрация продавца...');
    const sellerEmail = `seller-debug-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: sellerEmail,
      password: 'password123',
      first_name: 'Debug',
      last_name: 'Seller',
      role: 'seller'
    });

    // 4. Логин продавца
    const sellerLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: sellerEmail,
      password: 'password123'
    });
    const sellerToken = sellerLoginResponse.data.token;

    // 5. Получение существующего товара
    console.log('3️⃣ Получение существующего товара...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    let product = productsResponse.data.products[0];
    
    console.log('📋 Товар:', product.title);
    console.log('📋 ID товара:', product.id);
    console.log('📋 Продавец товара:', product.seller_id);

    // 6. Проверка, кто владелец товара
    console.log('4️⃣ Проверка владельца товара...');
    const sellerInfoResponse = await axios.get(`${API_BASE}/auth/me`, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });
    
    console.log('📋 ID нашего продавца:', sellerInfoResponse.data.user.id);
    console.log('📋 Товар принадлежит нашему продавцу?', product.seller_id === sellerInfoResponse.data.user.id);

    if (product.seller_id !== sellerInfoResponse.data.user.id) {
      console.log('❌ Проблема: товар принадлежит другому продавцу!');
      console.log('📋 Нужно создать товар для нашего продавца...');
      
      // Создаем товар для нашего продавца
      const createProductResponse = await axios.post(`${API_BASE}/seller/products`, {
        title: 'Товар для тестирования бронирования',
        description: 'Описание товара для тестирования',
        price_per_day: 500,
        category_id: '550e8400-e29b-41d4-a716-446655440000',
        pickup_address: 'Москва, ул. Тестовая, 123',
        deposit_amount: 1000
      }, {
        headers: { 'Authorization': `Bearer ${sellerToken}` }
      });

      if (createProductResponse.data.success) {
        console.log('✅ Товар создан для нашего продавца');
        // Получаем обновленный список товаров
        const updatedProductsResponse = await axios.get(`${API_BASE}/products`);
        product = updatedProductsResponse.data.products.find(p => 
          p.title === 'Товар для тестирования бронирования'
        );
        
        if (product) {
          console.log('📋 Наш товар:', product.title, '(ID:', product.id, ')');
        }
      }
    }

    // 7. Создание бронирования
    console.log('5️⃣ Создание бронирования...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    const draftResponse = await axios.post(`${API_BASE}/bookings/draft`, {
      productId: product.id,
      startDate: tomorrow.toISOString().split('T')[0],
      endDate: dayAfterTomorrow.toISOString().split('T')[0],
      quantity: 1,
      notes: 'Тестовое бронирование'
    }, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (draftResponse.data.success) {
      console.log('✅ Черновик создан:', draftResponse.data.booking.id);
      
      // 8. Отправка бронирования
      const submitResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/submit`, {}, {
        headers: { 'Authorization': `Bearer ${clientToken}` }
      });

      if (submitResponse.data.success) {
        console.log('✅ Бронирование отправлено');
        
        // 9. Проверка списка бронирований продавца
        console.log('6️⃣ Проверка списка бронирований продавца...');
        const sellerBookingsResponse = await axios.get(`${API_BASE}/bookings?role=seller`, {
          headers: { 'Authorization': `Bearer ${sellerToken}` }
        });

        console.log('📋 Бронирования продавца:', sellerBookingsResponse.data.bookings.length);
        sellerBookingsResponse.data.bookings.forEach((booking, index) => {
          console.log(`   ${index + 1}. ID: ${booking.id}, Status: ${booking.status}, Product: ${booking.product_title}`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

debugBookingOwnership(); 