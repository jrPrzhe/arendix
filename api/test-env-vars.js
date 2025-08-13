require('dotenv').config();

console.log('🔍 Проверка переменных окружения...\n');

const requiredVars = [
  'PORT',
  'NODE_ENV',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_SECRET',
  'JWT_EXPIRES_IN'
];

console.log('📋 Проверка обязательных переменных:');
requiredVars.forEach(varName => {
  const value = process.env[varName];
  const status = value ? '✅' : '❌';
  const displayValue = varName.includes('PASSWORD') || varName.includes('SECRET') 
    ? (value ? '***' : 'отсутствует')
    : value || 'отсутствует';
  
  console.log(`${status} ${varName}: ${displayValue}`);
});

console.log('\n🔍 Дополнительные переменные:');
const additionalVars = [
  'SENDGRID_API_KEY',
  'EMAIL_FROM',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'MAX_FILE_SIZE',
  'UPLOAD_PATH',
  'RATE_LIMIT_WINDOW_MS',
  'RATE_LIMIT_MAX_REQUESTS'
];

additionalVars.forEach(varName => {
  const value = process.env[varName];
  const status = value ? '✅' : '⚠️';
  const displayValue = varName.includes('KEY') || varName.includes('SECRET')
    ? (value ? '***' : 'отсутствует')
    : value || 'отсутствует';
  
  console.log(`${status} ${varName}: ${displayValue}`);
}); 