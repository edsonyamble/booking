# Базовый образ для сборки NestJS
FROM node:20-alpine as base
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Продакшн образ
FROM node:20-alpine as production
WORKDIR /app
COPY --from=base /app/package*.json ./
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/tsconfig*.json ./
COPY --from=base /app/dist ./dist
COPY --from=base /app/src ./src
EXPOSE 3000
CMD ["node", "dist/main.js"]
