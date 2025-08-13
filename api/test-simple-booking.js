const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testSimpleBooking() {
  try {
    console.log('🔍 Простой тест API бронирований...\n');
    
    // 1. Проверка доступности сервера
    console.log('1. Проверка доступности сервера...');
    try {
      const response = await axios.get(`${API_BASE}/products`);
      console.log('✅ Сервер доступен');
    } catch (error) {
      console.log('❌ Сервер недоступен:', error.message);
      return;
    }
    
    // 2. Регистрация тестового пользователя
    console.log('2. Регистрация тестового пользователя...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'testuser@booking.com',
        password: 'password123',
        first_name: 'Test',
        last_name: 'User',
        role: 'client'
      });
      console.log('✅ Пользователь зарегистрирован');
    } catch (error) {
      if (error.response?.data?.error?.includes('уже существует')) {
        console.log('ℹ️ Пользователь уже существует');
      } else {
        console.log('❌ Ошибка регистрации:', error.response?.data?.error);
        return;
      }
    }
    
    // 3. Вход пользователя
    console.log('3. Вход пользователя...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'testuser@booking.com',
      password: 'password123'
    });
    const token = loginResponse.data.token;
    console.log('✅ Пользователь вошел в систему');
    
    // 4. Проверка API бронирований
    console.log('4. Проверка API бронирований...');
    try {
      const bookingsResponse = await axios.get(`${API_BASE}/bookings/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ API бронирований работает');
      console.log('📋 Бронирования:', bookingsResponse.data);
    } catch (error) {
      console.log('❌ Ошибка API бронирований:', error.response?.data?.error || error.message);
    }
    
    console.log('\n✅ Тест завершен!');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.response?.data?.error || error.message);
  }
}

testSimpleBooking(); 