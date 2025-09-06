# Основной Dockerfile для API сервера
FROM node:18-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем package.json и package-lock.json из api папки
COPY api/package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем исходный код API
COPY api/ ./

# Создаем папку для загрузок
RUN mkdir -p uploads

# Устанавливаем права на папку uploads
RUN chmod 755 uploads

# Открываем порт
EXPOSE 3001

# Создаем пользователя для безопасности
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Меняем владельца файлов
RUN chown -R nodejs:nodejs /app
USER nodejs

# Команда запуска
CMD ["npm", "start"]
