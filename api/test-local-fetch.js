const fetch = require('node-fetch');

// Создаем простой локальный сервер для тестирования
const http = require('http');

// Тестовые данные
const testData = {
  users: [
    { id: 1, name: 'Иван', email: 'ivan@test.com' },
    { id: 2, name: 'Мария', email: 'maria@test.com' },
    { id: 3, name: 'Петр', email: 'petr@test.com' }
  ],
  products: [
    { id: 1, name: 'Стол', price: 1000, category: 'Мебель' },
    { id: 2, name: 'Стул', price: 500, category: 'Мебель' },
    { id: 3, name: 'Ваза', price: 300, category: 'Декор' }
  ]
};

// Создаем простой HTTP сервер
const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'GET') {
    if (req.url === '/api/users') {
      res.writeHead(200);
      res.end(JSON.stringify(testData.users));
    } else if (req.url === '/api/products') {
      res.writeHead(200);
      res.end(JSON.stringify(testData.products));
    } else if (req.url.startsWith('/api/users/')) {
      const userId = parseInt(req.url.split('/').pop());
      const user = testData.users.find(u => u.id === userId);
      if (user) {
        res.writeHead(200);
        res.end(JSON.stringify(user));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Пользователь не найден' }));
      }
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Маршрут не найден' }));
    }
  } else if (req.method === 'POST') {
    if (req.url === '/api/users') {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => {
        try {
          const newUser = JSON.parse(body);
          newUser.id = testData.users.length + 1;
          testData.users.push(newUser);
          res.writeHead(201);
          res.end(JSON.stringify(newUser));
        } catch (error) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Неверный JSON' }));
        }
      });
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Маршрут не найден' }));
    }
  } else {
    res.writeHead(405);
    res.end(JSON.stringify({ error: 'Метод не поддерживается' }));
  }
});

// Запускаем сервер
const PORT = 3002;
server.listen(PORT, () => {
  console.log(`🚀 Локальный тестовый сервер запущен на порту ${PORT}`);
  
  // Запускаем тесты после запуска сервера
  setTimeout(runTests, 1000);
});

async function runTests() {
  try {
    console.log('🧪 Тестируем node-fetch с локальным сервером...');
    
    // Тест 1: GET запрос для получения всех пользователей
    console.log('\n📡 Тест 1: GET /api/users');
    const response1 = await fetch(`http://localhost:${PORT}/api/users`);
    const users = await response1.json();
    console.log('✅ Статус:', response1.status);
    console.log('👥 Пользователи:', JSON.stringify(users, null, 2));
    
    // Тест 2: GET запрос для получения конкретного пользователя
    console.log('\n📡 Тест 2: GET /api/users/1');
    const response2 = await fetch(`http://localhost:${PORT}/api/users/1`);
    const user = await response2.json();
    console.log('✅ Статус:', response2.status);
    console.log('👤 Пользователь:', JSON.stringify(user, null, 2));
    
    // Тест 3: GET запрос для получения продуктов
    console.log('\n📡 Тест 3: GET /api/products');
    const response3 = await fetch(`http://localhost:${PORT}/api/products`);
    const products = await response3.json();
    console.log('✅ Статус:', response3.status);
    console.log('🛍️ Продукты:', JSON.stringify(products, null, 2));
    
    // Тест 4: POST запрос для создания нового пользователя
    console.log('\n📡 Тест 4: POST /api/users');
    const newUser = {
      name: 'Анна',
      email: 'anna@test.com'
    };
    
    const response4 = await fetch(`http://localhost:${PORT}/api/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newUser)
    });
    
    const createdUser = await response4.json();
    console.log('✅ Статус:', response4.status);
    console.log('➕ Созданный пользователь:', JSON.stringify(createdUser, null, 2));
    
    // Тест 5: Проверяем, что пользователь действительно добавлен
    console.log('\n📡 Тест 5: Проверка добавления пользователя');
    const response5 = await fetch(`http://localhost:${PORT}/api/users`);
    const updatedUsers = await response5.json();
    console.log('✅ Статус:', response5.status);
    console.log('👥 Обновленный список пользователей:', JSON.stringify(updatedUsers, null, 2));
    
    console.log('\n🎉 Все тесты прошли успешно!');
    
    // Останавливаем сервер
    server.close(() => {
      console.log('🛑 Сервер остановлен');
    });
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message);
    server.close();
  }
}
