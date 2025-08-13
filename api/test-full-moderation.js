const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testFullModeration() {
  try {
    console.log('🔍 Полный тест функциональности модерации...\n');

    // 1. Вход администратора
    console.log('1️⃣ Вход администратора...');
    let adminToken;
    try {
      const adminLogin = await axios.post(`${API_BASE}/auth/login`, {
        email: 'admin@arenda.com',
        password: 'admin123'
      });
      adminToken = adminLogin.data.token;
      console.log('✅ Администратор вошел в систему');
    } catch (error) {
      console.log('❌ Ошибка входа администратора:', error.response?.data || error.message);
      return;
    }

    // 2. Вход продавца
    console.log('\n2️⃣ Вход продавца...');
    let sellerToken;
    try {
      const sellerLogin = await axios.post(`${API_BASE}/auth/login`, {
        email: 'seller@arenda.com',
        password: 'seller123'
      });
      sellerToken = sellerLogin.data.token;
      console.log('✅ Продавец вошел в систему');
    } catch (error) {
      console.log('❌ Ошибка входа продавца:', error.response?.data || error.message);
      return;
    }

    // 3. Создание товара продавцом
    console.log('\n3️⃣ Создание товара продавцом...');
    let newProduct;
    try {
      const createProductResponse = await axios.post(`${API_BASE}/seller/products`, {
        title: 'Тестовый товар для модерации',
        description: 'Описание тестового товара',
        price_per_day: 1000,
        category_id: '550e8400-e29b-41d4-a716-446655440000', // ID категории из seed данных
        pickup_address: 'Москва, ул. Тестовая, 1',
        deposit_amount: 5000,
        min_rental_days: 1
      }, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      
      newProduct = createProductResponse.data.product;
      console.log('✅ Товар создан:', {
        id: newProduct.id,
        title: newProduct.title,
        status: newProduct.status
      });
    } catch (error) {
      console.log('❌ Ошибка создания товара:', error.response?.data || error.message);
      return;
    }

    // 4. Проверка, что товар появился в списке для модерации
    console.log('\n4️⃣ Проверка товара в списке модерации...');
    try {
      const moderationProducts = await axios.get(`${API_BASE}/admin/products?status=moderation`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      
      const foundProduct = moderationProducts.data.products.find(p => p.id === newProduct.id);
      if (foundProduct) {
        console.log('✅ Товар найден в списке модерации:', {
          id: foundProduct.id,
          title: foundProduct.title,
          status: foundProduct.status,
          seller: foundProduct.seller_name
        });
      } else {
        console.log('❌ Товар не найден в списке модерации');
        return;
      }
    } catch (error) {
      console.log('❌ Ошибка получения списка модерации:', error.response?.data || error.message);
      return;
    }

    // 5. Модерация товара (одобрение)
    console.log('\n5️⃣ Модерация товара (одобрение)...');
    try {
      const approveResult = await axios.patch(`${API_BASE}/admin/products/${newProduct.id}/moderate`, {
        status: 'active',
        reason: 'Товар соответствует требованиям качества'
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      
      console.log('✅ Товар одобрен:', {
        success: approveResult.data.success,
        product: approveResult.data.product
      });
    } catch (error) {
      console.log('❌ Ошибка одобрения товара:', error.response?.data || error.message);
      return;
    }

    // 6. Проверка, что товар исчез из списка модерации
    console.log('\n6️⃣ Проверка обновления списка модерации...');
    try {
      const moderationProductsAfter = await axios.get(`${API_BASE}/admin/products?status=moderation`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      
      const foundProductAfter = moderationProductsAfter.data.products.find(p => p.id === newProduct.id);
      if (!foundProductAfter) {
        console.log('✅ Товар исчез из списка модерации');
      } else {
        console.log('❌ Товар все еще в списке модерации');
      }
    } catch (error) {
      console.log('❌ Ошибка проверки списка модерации:', error.response?.data || error.message);
    }

    // 7. Проверка, что товар появился в активных товарах
    console.log('\n7️⃣ Проверка активных товаров...');
    try {
      const activeProducts = await axios.get(`${API_BASE}/admin/products?status=active`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      
      const foundActiveProduct = activeProducts.data.products.find(p => p.id === newProduct.id);
      if (foundActiveProduct) {
        console.log('✅ Товар найден в активных товарах:', {
          id: foundActiveProduct.id,
          title: foundActiveProduct.title,
          status: foundActiveProduct.status
        });
      } else {
        console.log('❌ Товар не найден в активных товарах');
      }
    } catch (error) {
      console.log('❌ Ошибка получения активных товаров:', error.response?.data || error.message);
    }

    // 8. Проверка товаров продавца
    console.log('\n8️⃣ Проверка товаров продавца...');
    try {
      const sellerProducts = await axios.get(`${API_BASE}/seller/products`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      
      const sellerProduct = sellerProducts.data.products.find(p => p.id === newProduct.id);
      if (sellerProduct) {
        console.log('✅ Товар найден у продавца:', {
          id: sellerProduct.id,
          title: sellerProduct.title,
          status: sellerProduct.status
        });
      } else {
        console.log('❌ Товар не найден у продавца');
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров продавца:', error.response?.data || error.message);
    }

    // 9. Тест отклонения товара
    console.log('\n9️⃣ Тест отклонения товара...');
    try {
      // Создаем еще один товар для теста отклонения
      const rejectProductResponse = await axios.post(`${API_BASE}/seller/products`, {
        title: 'Товар для отклонения',
        description: 'Товар с плохим описанием',
        price_per_day: 50000, // Завышенная цена
        category_id: '550e8400-e29b-41d4-a716-446655440000',
        pickup_address: 'Москва, ул. Тестовая, 2',
        deposit_amount: 1000,
        min_rental_days: 1
      }, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      
      const rejectProduct = rejectProductResponse.data.product;
      console.log('✅ Создан товар для отклонения:', rejectProduct.title);

      // Отклоняем товар
      const rejectResult = await axios.patch(`${API_BASE}/admin/products/${rejectProduct.id}/moderate`, {
        status: 'inactive',
        reason: 'Завышенная цена'
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      
      console.log('✅ Товар отклонен:', {
        success: rejectResult.data.success,
        product: rejectResult.data.product
      });
    } catch (error) {
      console.log('❌ Ошибка теста отклонения:', error.response?.data || error.message);
    }

    console.log('\n🎉 Полный тест модерации завершен!');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testFullModeration(); 