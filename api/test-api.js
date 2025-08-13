const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testAPI() {
  try {
    console.log('🧪 Тестирование API...\n');

    // Тест 1: Health check
    console.log('1️⃣ Проверка здоровья сервера...');
    const health = await axios.get(`${API_BASE.replace('/api', '')}/health`);
    console.log('✅ Health check:', health.data);

    // Тест 2: Регистрация
    console.log('\n2️⃣ Тест регистрации...');
    try {
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
        email: 'test@example.com',
        password: 'test123',
        first_name: 'Тест',
        last_name: 'Пользователь',
        phone: '+7-999-123-45-67',
        role: 'client'
      });
      console.log('✅ Регистрация успешна:', registerResponse.data);
    } catch (error) {
      if (error.response?.data?.error?.includes('уже существует')) {
        console.log('ℹ️ Пользователь уже существует (это нормально)');
      } else {
        console.log('❌ Ошибка регистрации:', error.response?.data || error.message);
      }
    }

    // Тест 3: Вход
    console.log('\n3️⃣ Тест входа...');
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'client@arenda.com',
        password: 'client123'
      });
      console.log('✅ Вход успешен:', {
        message: loginResponse.data.message,
        user: loginResponse.data.user.email,
        token: loginResponse.data.token ? 'Получен' : 'Отсутствует'
      });
      
      const token = loginResponse.data.token;

      // Тест 4: Получение категорий
      console.log('\n4️⃣ Тест получения категорий...');
      const categoriesResponse = await axios.get(`${API_BASE}/categories`);
      console.log('✅ Категории получены:', {
        success: categoriesResponse.data.success,
        count: categoriesResponse.data.categories?.length || 0
      });

      // Тест 5: Получение товаров
      console.log('\n5️⃣ Тест получения товаров...');
      const productsResponse = await axios.get(`${API_BASE}/products`);
      console.log('✅ Товары получены:', {
        success: productsResponse.data.success,
        count: productsResponse.data.products?.length || 0
      });

      // Тест 6: Получение профиля (с токеном)
      console.log('\n6️⃣ Тест получения профиля...');
      const profileResponse = await axios.get(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Профиль получен:', {
        email: profileResponse.data.user.email,
        role: profileResponse.data.user.role
      });

    } catch (error) {
      console.log('❌ Ошибка входа:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testAPI(); 