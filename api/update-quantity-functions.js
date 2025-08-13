const { createQuantityFunctions } = require('./src/migrations/quantity-functions');

async function updateQuantityFunctions() {
  try {
    console.log('🔧 Обновление функций quantity...');
    await createQuantityFunctions();
    console.log('✅ Функции quantity обновлены успешно!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка обновления функций:', error);
    process.exit(1);
  }
}

updateQuantityFunctions();