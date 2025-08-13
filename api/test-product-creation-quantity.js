const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testProductCreationWithQuantity() {
  console.log('🧪 Тест создания товара с количеством...');
  
  try {
    // 1. Регистрация продавца
    console.log('\n1️⃣ Регистрация продавца...');
    const sellerData = {
      email: `seller_${Date.now()}@test.com`,
      password: 'test123',
      firstName: 'Тест',
      lastName: 'Продавец',
      role: 'seller'
    };

    const sellerReg = await axios.post(`${API_BASE}/auth/register`, sellerData);
    const sellerToken = sellerReg.data.token;
    console.log('✅ Продавец зарегистрирован');

    // 2. Получение категорий
    console.log('\n2️⃣ Получение категорий...');
    const categoriesRes = await axios.get(`${API_BASE}/categories`);
    
    if (categoriesRes.data.categories.length === 0) {
      console.log('❌ Нет категорий для создания товара');
      return;
    }
    
    const categoryId = categoriesRes.data.categories[0].id;
    console.log(`✅ Категория найдена: ${categoriesRes.data.categories[0].name}`);

    // 3. Создание товара с quantity
    console.log('\n3️⃣ Создание товара с quantity...');
    const productData = {
      title: 'Тестовый товар с количеством',
      description: 'Описание товара для тестирования quantity функционала',
      price_per_day: 500,
      category_id: categoryId,
      pickup_address: 'Тестовый адрес',
      deposit_amount: 200,
      min_rental_days: 1,
      quantity: 5
    };

    const productRes = await axios.post(`${API_BASE}/seller/products`, productData, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });

    console.log('✅ Товар создан:', {
      id: productRes.data.product.id,
      title: productRes.data.product.title,
      quantity: productRes.data.product.quantity,
      available_quantity: productRes.data.product.available_quantity
    });

    // 4. Проверка товара через API
    console.log('\n4️⃣ Проверка товара через публичный API...');
    const checkRes = await axios.get(`${API_BASE}/products/${productRes.data.product.id}`);
    
    console.log('✅ Товар найден в публичном API:', {
      title: checkRes.data.product.title,
      quantity: checkRes.data.product.quantity,
      available_quantity: checkRes.data.product.available_quantity
    });

    // 5. Редактирование товара с изменением quantity
    console.log('\n5️⃣ Редактирование товара с изменением quantity...');
    const updateData = {
      title: 'Обновленный товар с новым количеством',
      description: productData.description,
      price_per_day: productData.price_per_day,
      category_id: productData.category_id,
      pickup_address: productData.pickup_address,
      deposit_amount: productData.deposit_amount,
      min_rental_days: productData.min_rental_days,
      quantity: 10,
      available_quantity: 8
    };

    const updateRes = await axios.put(`${API_BASE}/seller/products/${productRes.data.product.id}`, updateData, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });

    console.log('✅ Товар обновлен:', {
      title: updateRes.data.product.title,
      quantity: updateRes.data.product.quantity,
      available_quantity: updateRes.data.product.available_quantity
    });

    console.log('\n🎉 Тест создания и редактирования товара с quantity завершен успешно!');

  } catch (error) {
    console.error('❌ Ошибка в тесте:', error.response?.data || error.message);
  }
}

testProductCreationWithQuantity();