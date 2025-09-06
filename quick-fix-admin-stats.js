#!/usr/bin/env node

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

console.log('🚀 Быстрое исправление статистики администратора...\n');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/arenda_platform'
});

async function quickFix() {
  let client;
  
  try {
    // Подключение к базе данных
    console.log('1️⃣ Подключение к базе данных...');
    client = await pool.connect();
    console.log('✅ Подключение установлено');
    
    // Создаем минимальные таблицы если их нет
    console.log('\n2️⃣ Проверка и создание таблиц...');
    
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
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'products',
        sql: `
          CREATE TABLE IF NOT EXISTS products (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            status VARCHAR(20) DEFAULT 'active',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'bookings',
        sql: `
          CREATE TABLE IF NOT EXISTS bookings (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            total_amount DECIMAL(10,2) DEFAULT 0,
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
    
    // Создаем администратора если его нет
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
    
    // Создаем минимальные тестовые данные
    console.log('\n4️⃣ Создание тестовых данных...');
    
    // Тестовые категории
    const categories = ['Декор', 'Мебель', 'Освещение'];
    for (const categoryName of categories) {
      const exists = await client.query('SELECT id FROM categories WHERE name = $1', [categoryName]);
      if (exists.rows.length === 0) {
        await client.query('INSERT INTO categories (name) VALUES ($1)', [categoryName]);
        console.log(`   ✅ Категория "${categoryName}" создана`);
      }
    }
    
    // Тестовые товары
    const products = [
      { name: 'Свадебная арка', status: 'active' },
      { name: 'Столы для банкета', status: 'pending' }
    ];
    
    for (const product of products) {
      const exists = await client.query('SELECT id FROM products WHERE name = $1', [product.name]);
      if (exists.rows.length === 0) {
        await client.query('INSERT INTO products (name, status) VALUES ($1, $2)', [product.name, product.status]);
        console.log(`   ✅ Товар "${product.name}" создан`);
      }
    }
    
    // Тестовые бронирования
    const bookings = [
      { amount: 5000, status: 'completed' },
      { amount: 3000, status: 'pending' }
    ];
    
    for (const booking of bookings) {
      await client.query('INSERT INTO bookings (total_amount, status) VALUES ($1, $2)', [booking.amount, booking.status]);
      console.log(`   ✅ Бронирование на сумму ${booking.amount} создано`);
    }
    
    // Проверяем статистику
    console.log('\n5️⃣ Проверка статистики...');
    
    const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'client') as total_clients,
        (SELECT COUNT(*) FROM users WHERE role = 'seller') as total_sellers,
        (SELECT COUNT(*) FROM users WHERE role = 'admin') as total_admins,
        (SELECT COUNT(*) FROM products) as total_products,
        (SELECT COUNT(*) FROM products WHERE status = 'pending') as pending_products,
        (SELECT COUNT(*) FROM bookings) as total_bookings,
        (SELECT COUNT(*) FROM categories) as total_categories
    `);
    
    console.log('📊 Статистика получена:');
    console.log(`   👥 Пользователей: ${stats.rows[0].total_clients + stats.rows[0].total_sellers + stats.rows[0].total_admins}`);
    console.log(`   🛍️  Товаров: ${stats.rows[0].total_products}`);
    console.log(`   📋 Бронирований: ${stats.rows[0].total_bookings}`);
    console.log(`   🏷️  Категорий: ${stats.rows[0].total_categories}`);
    
    console.log('\n🎉 Исправление завершено!');
    console.log('\n📋 Следующие шаги:');
    console.log('   1. Перезапустите API сервер');
    console.log('   2. Войдите как администратор: admin@example.com / admin123');
    console.log('   3. Проверьте вкладку "Статистика" в панели администратора');
    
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

quickFix();
