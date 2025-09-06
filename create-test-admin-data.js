const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/arenda_platform'
});

async function createTestAdminData() {
  try {
    console.log('🔧 Создание тестовых данных для администратора...');
    
    const client = await pool.connect();
    console.log('✅ Подключение к базе данных установлено');
    
    // Проверяем существование таблицы users
    const usersTableExists = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);
    
    if (!usersTableExists.rows[0].exists) {
      console.log('❌ Таблица users не существует. Создаем...');
      
      // Создаем таблицу users
      await client.query(`
        CREATE TABLE users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          role VARCHAR(20) NOT NULL DEFAULT 'client',
          status VARCHAR(20) NOT NULL DEFAULT 'active',
          first_name VARCHAR(100) NOT NULL,
          last_name VARCHAR(100) NOT NULL,
          phone VARCHAR(20),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
      console.log('✅ Таблица users создана');
    }
    
    // Проверяем существование администратора
    const adminExists = await client.query('SELECT id FROM users WHERE email = $1', ['admin@example.com']);
    
    if (adminExists.rows.length === 0) {
      console.log('👤 Создаем администратора...');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await client.query(`
        INSERT INTO users (email, password_hash, role, status, first_name, last_name)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, ['admin@example.com', hashedPassword, 'admin', 'active', 'Администратор', 'Системы']);
      
      console.log('✅ Администратор создан: admin@example.com / admin123');
    } else {
      console.log('✅ Администратор уже существует');
    }
    
    // Создаем тестовые таблицы если их нет
    const tables = [
      {
        name: 'products',
        sql: `
          CREATE TABLE products (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            price DECIMAL(10,2) NOT NULL,
            status VARCHAR(20) DEFAULT 'active',
            seller_id UUID,
            category_id UUID,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'bookings',
        sql: `
          CREATE TABLE bookings (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            client_id UUID,
            product_id UUID,
            total_amount DECIMAL(10,2) NOT NULL,
            status VARCHAR(20) DEFAULT 'pending',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'categories',
        sql: `
          CREATE TABLE categories (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(100) NOT NULL,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'reviews',
        sql: `
          CREATE TABLE reviews (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            reviewer_id UUID,
            product_id UUID,
            rating INTEGER CHECK (rating >= 1 AND rating <= 5),
            comment TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      }
    ];
    
    for (const table of tables) {
      const tableExists = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        );
      `, [table.name]);
      
      if (!tableExists.rows[0].exists) {
        console.log(`📋 Создаем таблицу ${table.name}...`);
        await client.query(table.sql);
        console.log(`✅ Таблица ${table.name} создана`);
      } else {
        console.log(`✅ Таблица ${table.name} уже существует`);
      }
    }
    
    // Создаем тестовые данные
    console.log('📊 Создаем тестовые данные...');
    
    // Тестовые категории
    const categories = [
      { name: 'Декор для свадьбы', description: 'Украшения для свадебных церемоний' },
      { name: 'Мебель для аренды', description: 'Мебель для различных мероприятий' },
      { name: 'Освещение', description: 'Осветительные приборы и гирлянды' }
    ];
    
    for (const category of categories) {
      const categoryExists = await client.query('SELECT id FROM categories WHERE name = $1', [category.name]);
      if (categoryExists.rows.length === 0) {
        await client.query('INSERT INTO categories (name, description) VALUES ($1, $2)', [category.name, category.description]);
        console.log(`✅ Категория "${category.name}" создана`);
      }
    }
    
    // Тестовые пользователи
    const testUsers = [
      { email: 'client1@example.com', password: 'client123', role: 'client', firstName: 'Иван', lastName: 'Клиентов' },
      { email: 'seller1@example.com', password: 'seller123', role: 'seller', firstName: 'Петр', lastName: 'Продавцов' }
    ];
    
    for (const user of testUsers) {
      const userExists = await client.query('SELECT id FROM users WHERE email = $1', [user.email]);
      if (userExists.rows.length === 0) {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        await client.query(`
          INSERT INTO users (email, password_hash, role, status, first_name, last_name)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [user.email, hashedPassword, user.role, 'active', user.firstName, user.lastName]);
        console.log(`✅ Пользователь ${user.role} "${user.email}" создан`);
      }
    }
    
    // Тестовые товары
    const products = [
      { name: 'Свадебная арка', description: 'Красивая арка для свадебной церемонии', price: 5000, status: 'active' },
      { name: 'Столы для банкета', description: 'Комплект столов для банкета', price: 3000, status: 'pending' },
      { name: 'Гирлянды', description: 'Светодиодные гирлянды для украшения', price: 1500, status: 'active' }
    ];
    
    for (const product of products) {
      const productExists = await client.query('SELECT id FROM products WHERE name = $1', [product.name]);
      if (productExists.rows.length === 0) {
        await client.query(`
          INSERT INTO products (name, description, price, status)
          VALUES ($1, $2, $3, $4)
        `, [product.name, product.description, product.price, product.status]);
        console.log(`✅ Товар "${product.name}" создан`);
      }
    }
    
    // Тестовые бронирования
    const bookings = [
      { total_amount: 5000, status: 'completed' },
      { total_amount: 3000, status: 'in_progress' },
      { total_amount: 1500, status: 'pending' }
    ];
    
    for (const booking of bookings) {
      await client.query(`
        INSERT INTO bookings (total_amount, status)
        VALUES ($1, $2)
      `, [booking.total_amount, booking.status]);
      console.log(`✅ Бронирование на сумму ${booking.total_amount} создано`);
    }
    
    console.log('\n🎉 Тестовые данные успешно созданы!');
    console.log('📋 Доступные аккаунты:');
    console.log('   👑 Администратор: admin@example.com / admin123');
    console.log('   👤 Клиент: client1@example.com / client123');
    console.log('   🏪 Продавец: seller1@example.com / seller123');
    
    client.release();
    
  } catch (error) {
    console.error('❌ Ошибка создания тестовых данных:', error);
  } finally {
    await pool.end();
  }
}

createTestAdminData();
