#!/usr/bin/env node

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

console.log('🚀 Полное исправление статистики администратора...\n');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/arenda_platform'
});

async function fixAdminStatsComplete() {
  let client;
  
  try {
    // Подключение к базе данных
    console.log('1️⃣ Подключение к базе данных...');
    client = await pool.connect();
    console.log('✅ Подключение установлено');
    
    // Создаем все необходимые таблицы
    console.log('\n2️⃣ Создание таблиц...');
    
    const tables = [
      {
        name: 'users',
        sql: `
          CREATE TABLE IF NOT EXISTS users (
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
        `
      },
      {
        name: 'products',
        sql: `
          CREATE TABLE IF NOT EXISTS products (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            price DECIMAL(10,2) NOT NULL DEFAULT 0,
            status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive', 'rejected')),
            seller_id UUID,
            category_id UUID,
            quantity INTEGER DEFAULT 1,
            is_available BOOLEAN DEFAULT true,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'bookings',
        sql: `
          CREATE TABLE IF NOT EXISTS bookings (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            client_id UUID,
            product_id UUID,
            total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
            status VARCHAR(20) DEFAULT 'pending',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'categories',
        sql: `
          CREATE TABLE IF NOT EXISTS categories (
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
          CREATE TABLE IF NOT EXISTS reviews (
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
      try {
        await client.query(table.sql);
        console.log(`   ✅ Таблица ${table.name} готова`);
      } catch (error) {
        console.log(`   ⚠️  Ошибка таблицы ${table.name}:`, error.message);
      }
    }
    
    // Создаем администратора
    console.log('\n3️⃣ Проверка администратора...');
    const adminExists = await client.query('SELECT id FROM users WHERE email = $1', ['admin@example.com']);
    
    if (adminExists.rows.length === 0) {
      console.log('   👑 Создаем администратора...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await client.query(`
        INSERT INTO users (email, password_hash, role, status, first_name, last_name)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, ['admin@example.com', hashedPassword, 'admin', 'active', 'Администратор', 'Системы']);
      
      console.log('   ✅ Администратор создан: admin@example.com / admin123');
    } else {
      console.log('   ✅ Администратор уже существует');
    }
    
    // Создаем тестовые данные
    console.log('\n4️⃣ Создание тестовых данных...');
    
    // Тестовые категории
    const categories = ['Декор', 'Мебель', 'Освещение', 'Техника', 'Текстиль'];
    for (const categoryName of categories) {
      const exists = await client.query('SELECT id FROM categories WHERE name = $1', [categoryName]);
      if (exists.rows.length === 0) {
        await client.query('INSERT INTO categories (name) VALUES ($1)', [categoryName]);
        console.log(`   ✅ Категория "${categoryName}" создана`);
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
        console.log(`   ✅ Пользователь ${user.role} "${user.email}" создан`);
      }
    }
    
    // Тестовые товары
    const products = [
      { name: 'Свадебная арка', description: 'Красивая арка для свадебной церемонии', price: 5000, status: 'active' },
      { name: 'Столы для банкета', description: 'Комплект столов для банкета', price: 3000, status: 'pending' },
      { name: 'Гирлянды', description: 'Светодиодные гирлянды для украшения', price: 1500, status: 'active' },
      { name: 'Стулья складные', description: 'Складные стулья для мероприятий', price: 800, status: 'inactive' },
      { name: 'Фотоаппарат', description: 'Профессиональный фотоаппарат', price: 12000, status: 'rejected' }
    ];
    
    for (const product of products) {
      const productExists = await client.query('SELECT id FROM products WHERE name = $1', [product.name]);
      if (productExists.rows.length === 0) {
        await client.query(`
          INSERT INTO products (name, description, price, status)
          VALUES ($1, $2, $3, $4)
        `, [product.name, product.description, product.price, product.status]);
        console.log(`   ✅ Товар "${product.name}" создан (статус: ${product.status})`);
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
      console.log(`   ✅ Бронирование на сумму ${booking.total_amount} создано`);
    }
    
    // Проверяем финальную статистику
    console.log('\n5️⃣ Проверка финальной статистики...');
    
    const finalStats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'client') as total_clients,
        (SELECT COUNT(*) FROM users WHERE role = 'seller') as total_sellers,
        (SELECT COUNT(*) FROM users WHERE role = 'admin') as total_admins,
        (SELECT COUNT(*) FROM products) as total_products,
        (SELECT COUNT(*) FROM products WHERE status = 'pending') as pending_products,
        (SELECT COUNT(*) FROM products WHERE status = 'active') as active_products,
        (SELECT COUNT(*) FROM products WHERE status = 'inactive') as inactive_products,
        (SELECT COUNT(*) FROM products WHERE status = 'rejected') as rejected_products,
        (SELECT COUNT(*) FROM bookings) as total_bookings,
        (SELECT COUNT(*) FROM categories) as total_categories,
        (SELECT COUNT(*) FROM reviews) as total_reviews,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE status = 'completed') as total_revenue
    `);
    
    const stats = finalStats.rows[0];
    console.log('📊 Финальная статистика:');
    console.log(`   👥 Пользователей: ${parseInt(stats.total_clients) + parseInt(stats.total_sellers) + parseInt(stats.total_admins)}`);
    console.log(`   🛍️  Товаров: ${stats.total_products}`);
    console.log(`   📋 Бронирований: ${stats.total_bookings}`);
    console.log(`   🏷️  Категорий: ${stats.total_categories}`);
    console.log(`   💰 Доход: ₽${stats.total_revenue}`);
    console.log(`   ⏳ На модерации: ${stats.pending_products}`);
    console.log(`   ✅ Активных товаров: ${stats.active_products}`);
    
    console.log('\n🎉 Полное исправление завершено!');
    console.log('\n📋 Следующие шаги:');
    console.log('   1. Перезапустите API сервер: cd api && npm run dev');
    console.log('   2. Войдите как администратор: admin@example.com / admin123');
    console.log('   3. Проверьте вкладку "Статистика" в панели администратора');
    
    client.release();
    
  } catch (error) {
    console.error('\n❌ Ошибка исправления:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 База данных недоступна. Проверьте:');
      console.log('   - Запущен ли PostgreSQL сервер');
      console.log('   - Правильность DATABASE_URL в .env файле');
    }
    
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

fixAdminStatsComplete();
