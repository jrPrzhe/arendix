const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testModeration() {
  try {
    console.log('🔍 Тестирование функциональности модерации...\n');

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

    // 2. Получение товаров для модерации
    console.log('\n2️⃣ Получение товаров для модерации...');
    try {
      const moderationProducts = await axios.get(`${API_BASE}/admin/products?status=moderation`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.log('✅ Товары для модерации получены:', {
        success: moderationProducts.data.success,
        count: moderationProducts.data.products?.length || 0
      });

      if (moderationProducts.data.products && moderationProducts.data.products.length > 0) {
        const productToModerate = moderationProducts.data.products[0];
        console.log('📦 Товар для модерации:', {
          id: productToModerate.id,
          title: productToModerate.title,
          status: productToModerate.status,
          seller: productToModerate.seller_name
        });

        // 3. Модерация товара (одобрение)
        console.log('\n3️⃣ Модерация товара (одобрение)...');
        try {
          const approveResult = await axios.patch(`${API_BASE}/admin/products/${productToModerate.id}/moderate`, {
            status: 'active',
            reason: 'Товар соответствует требованиям'
          }, {
            headers: { Authorization: `Bearer ${adminToken}` }
          });
          console.log('✅ Товар одобрен:', {
            success: approveResult.data.success,
            product: approveResult.data.product
          });
        } catch (error) {
          console.log('❌ Ошибка одобрения товара:', error.response?.data || error.message);
        }
      } else {
        console.log('⚠️ Нет товаров для модерации');
      }

    } catch (error) {
      console.log('❌ Ошибка получения товаров для модерации:', error.response?.data || error.message);
    }

    // 4. Получение всех товаров (включая активные)
    console.log('\n4️⃣ Получение всех товаров...');
    try {
      const allProducts = await axios.get(`${API_BASE}/admin/products`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.log('✅ Все товары получены:', {
        success: allProducts.data.success,
        count: allProducts.data.products?.length || 0
      });

      // Группировка по статусам
      const statusCounts = {};
      allProducts.data.products?.forEach(product => {
        statusCounts[product.status] = (statusCounts[product.status] || 0) + 1;
      });
      console.log('📊 Статистика по статусам:', statusCounts);

    } catch (error) {
      console.log('❌ Ошибка получения всех товаров:', error.response?.data || error.message);
    }

    // 5. Тест отклонения товара (если есть товары со статусом moderation)
    console.log('\n5️⃣ Тест отклонения товара...');
    try {
      const moderationProducts = await axios.get(`${API_BASE}/admin/products?status=moderation`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      if (moderationProducts.data.products && moderationProducts.data.products.length > 0) {
        const productToReject = moderationProducts.data.products[0];
        const rejectResult = await axios.patch(`${API_BASE}/admin/products/${productToReject.id}/moderate`, {
          status: 'inactive',
          reason: 'Товар не соответствует требованиям'
        }, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        console.log('✅ Товар отклонен:', {
          success: rejectResult.data.success,
          product: rejectResult.data.product
        });
      } else {
        console.log('⚠️ Нет товаров для отклонения');
      }
    } catch (error) {
      console.log('❌ Ошибка отклонения товара:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testModeration(); 