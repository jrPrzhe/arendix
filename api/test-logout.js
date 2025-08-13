const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testLogout() {
  try {
    console.log('🔍 Тестирование функциональности выхода...\n');

    // 1. Вход пользователя
    console.log('1️⃣ Вход пользователя...');
    let token;
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'client@arenda.com',
        password: 'client123'
      });
      token = loginResponse.data.token;
      console.log('✅ Пользователь вошел в систему');
      console.log('📋 Токен:', token.substring(0, 20) + '...');
    } catch (error) {
      console.log('❌ Ошибка входа:', error.response?.data || error.message);
      return;
    }

    // 2. Проверка доступа к защищенному ресурсу
    console.log('\n2️⃣ Проверка доступа к защищенному ресурсу...');
    try {
      const profileResponse = await axios.get(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Доступ к профилю получен:', {
        user: profileResponse.data.user.email,
        role: profileResponse.data.user.role
      });
    } catch (error) {
      console.log('❌ Ошибка получения профиля:', error.response?.data || error.message);
      return;
    }

    // 3. Тест выхода (если есть endpoint для logout)
    console.log('\n3️⃣ Тест выхода...');
    try {
      // Попробуем вызвать logout endpoint, если он существует
      const logoutResponse = await axios.post(`${API_BASE}/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Выход выполнен через API:', logoutResponse.data);
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('ℹ️ Endpoint /auth/logout не найден (это нормально, выход происходит на клиенте)');
      } else {
        console.log('⚠️ Ошибка при попытке выхода через API:', error.response?.data || error.message);
      }
    }

    // 4. Проверка, что токен больше не работает
    console.log('\n4️⃣ Проверка недействительности токена...');
    try {
      const profileResponseAfterLogout = await axios.get(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('❌ Токен все еще работает после выхода:', profileResponseAfterLogout.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Токен правильно недействителен после выхода');
      } else {
        console.log('⚠️ Неожиданная ошибка при проверке токена:', error.response?.data || error.message);
      }
    }

    // 5. Тест повторного входа
    console.log('\n5️⃣ Тест повторного входа...');
    try {
      const reloginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'client@arenda.com',
        password: 'client123'
      });
      const newToken = reloginResponse.data.token;
      console.log('✅ Повторный вход успешен');
      console.log('📋 Новый токен:', newToken.substring(0, 20) + '...');
      
      // Проверяем, что новый токен работает
      const newProfileResponse = await axios.get(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${newToken}` }
      });
      console.log('✅ Новый токен работает:', {
        user: newProfileResponse.data.user.email,
        role: newProfileResponse.data.user.role
      });
    } catch (error) {
      console.log('❌ Ошибка повторного входа:', error.response?.data || error.message);
    }

    console.log('\n🎉 Тест выхода завершен!');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testLogout(); 