# 📧 Восстановление настроек email рассылки

## Текущая ситуация
- ✅ Файл `.env` создан из `env.example`
- ❌ Email настройки содержат демо-данные
- ❌ Последние рассылки завершились с ошибками

## Варианты восстановления

### 🔧 Вариант 1: Gmail (рекомендуется)

1. **Определите email для отправки**
   - Используйте ваш Gmail аккаунт
   - Или создайте новый специально для рассылок

2. **Создайте App Password**
   ```
   1. Перейдите в Google Account → Security
   2. Включите 2-Factor Authentication (если не включена)
   3. Security → 2-Step Verification → App passwords  
   4. Создайте пароль для "Mail"
   5. Скопируйте 16-символьный пароль
   ```

3. **Обновите .env файл**
   ```bash
   EMAIL_FROM=ваш-email@gmail.com
   EMAIL_USER=ваш-email@gmail.com  
   EMAIL_PASSWORD=ваш-app-password-16-символов
   EMAIL_SERVICE=gmail
   EMAIL_TRANSPORT=smtp
   FORCE_ETHEREAL=false
   ```

### 🔧 Вариант 2: Другой SMTP сервер

Если используете не Gmail:
```bash
EMAIL_FROM=ваш-email@domain.com
EMAIL_USER=ваш-email@domain.com
EMAIL_PASSWORD=ваш-пароль
EMAIL_SERVICE=
SMTP_HOST=smtp.вашдомен.com
SMTP_PORT=587
EMAIL_TRANSPORT=smtp
FORCE_ETHEREAL=false
```

### 🧪 Вариант 3: Временно использовать Ethereal (только для тестов)

```bash
EMAIL_TRANSPORT=ethereal
FORCE_ETHEREAL=true
# Остальные настройки можно оставить как есть
```

## Быстрый тест после настройки

```bash
# 1. Перезапустите API сервер
cd api
npm start

# 2. Протестируйте рассылку
node test-email-campaigns.js
```

## Проверка работы

После правильной настройки:
- Логи покажут успешные отправки
- В админ-панели рассылки будут выполняться без ошибок  
- Письма придут на реальные email адреса

---

**Что вам нужно сделать сейчас:**
1. Вспомнить или создать email для рассылок
2. Настроить App Password (для Gmail)
3. Обновить файл `api/.env`
4. Перезапустить сервер


