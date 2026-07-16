FROM node:20-alpine

WORKDIR /app

# Копируем манифесты и устанавливаем зависимости
COPY package*.json ./
RUN npm ci

# Копируем исходный код
COPY . .

# Открываем порт, на котором запускается фронтенд (например, 5173 для Vite)
EXPOSE 5173

# Запускаем dev-сервер (или "npm run start" / "npm run preview" в зависимости от вашего package.json)
CMD ["npm", "run", "dev", "--", "--host"]