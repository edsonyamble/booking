# Бронирование мест для событий

## Требования
- Node.js >= 20
- npm
- Docker и Docker Compose (для контейнерного запуска)
- PostgreSQL 16, Redis 7, RabbitMQ 3 (если поднимаются вручную)

## Переменные окружения (`backend/.env`)
```
PORT=3000
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=events
POSTGRES_SSL=false
REDIS_HOST=redis
REDIS_PORT=6379
RABBITMQ_URL=amqp://rabbitmq:5672
RABBITMQ_BOOKING_QUEUE=booking_events
```

## Инфраструктура
- PostgreSQL — хранит таблицы `events` и `bookings`, транзакции обеспечивают атомарность резервирования.
- Redis — выделен под кэш/блокировки; сейчас в коде не используется, но оставлен для расширения (например, rate-limit).
- RabbitMQ — очередь для публикации событий бронирования; пока не задействована, заготовка для асинхронной обработки.

## Запуск через Docker
1. Отредактируй `.env`, если нужно.
2. Выполни `docker compose up --build`.
3. API доступен на `http://localhost:3000/api`

## Локальный запуск без Docker
1. Создай базу данных `events`, примени `db/init.sql`.
2. Подними Redis и RabbitMQ или укажи их адреса в `.env`.
3. Выполни `npm install` и `npm run build`.
4. Запусти `npm run start:prod` (или `npm run start:dev` для разработки).

## Тесты
- Локально: `npm run test`
- В контейнере: `docker compose run --rm api npm run test`

## HTTP API
- `GET /api` — проверка живости.
- `POST /api/bookings/reserve`
  - Тело: `{ "event_id": number, "user_id": string }`
  - Ответ `201` при успехе: `{"id", "eventId", "userId", "createdAt", "remainingSeats"}`
  - Ошибки: `404` — событие не найдено, `409` — пользователь уже бронировал или мест нет.
