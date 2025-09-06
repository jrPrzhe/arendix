const bcrypt = require('bcrypt');

async function generateHash() {
  try {
    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    console.log('Пароль:', password);
    console.log('Хеш:', hash);
    
    // Проверяем, что хеш работает
    const isValid = await bcrypt.compare(password, hash);
    console.log('Хеш валиден:', isValid);
    
  } catch (error) {
    console.error('Ошибка:', error);
  }
}

generateHash();
