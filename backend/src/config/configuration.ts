export default () => ({
  http: {
    port: Number.parseInt(process.env.PORT ?? '3000', 10),
  },
  database: {
    host: process.env.POSTGRES_HOST ?? 'postgres',
    port: Number.parseInt(process.env.POSTGRES_PORT ?? '5432', 10),
    user: process.env.POSTGRES_USER ?? 'postgres',
    password: process.env.POSTGRES_PASSWORD ?? 'postgres',
    name: process.env.POSTGRES_DB ?? 'events',
    ssl: process.env.POSTGRES_SSL === 'true',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'redis',
    port: Number.parseInt(process.env.REDIS_PORT ?? '6379', 10),
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? 'amqp://rabbitmq:5672',
    bookingQueue: process.env.RABBITMQ_BOOKING_QUEUE ?? 'booking_events',
  },
});
