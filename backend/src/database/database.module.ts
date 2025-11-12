import { Inject, Logger, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { PG_POOL } from './database.constants';

const RETRY_ATTEMPTS = 10;
const RETRY_DELAY_MS = 3000;

async function wait(delayMs: number) {
  await new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: PG_POOL,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const logger = new Logger('PostgresPool');

        const pool = new Pool({
          host: configService.get<string>('database.host'),
          port: configService.get<number>('database.port'),
          user: configService.get<string>('database.user'),
          password: configService.get<string>('database.password'),
          database: configService.get<string>('database.name'),
          ssl: configService.get<boolean>('database.ssl')
            ? { rejectUnauthorized: false }
            : undefined,
        });

        pool.on('error', (error: Error) => {
          logger.error('Неожиданная ошибка соединения с Postgres', error.stack);
        });

        for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt += 1) {
          try {
            await pool.query('SELECT 1');
            logger.log('Соединение с Postgres установлено');
            return pool;
          } catch (error: unknown) {
            const details =
              error instanceof Error ? error.stack : JSON.stringify(error);
            logger.warn(
              `Попытка подключения к Postgres №${attempt} неуспешна: ${details}`,
            );

            if (attempt === RETRY_ATTEMPTS) {
              logger.error(
                'Ошибка подключения к Postgres. Превышено количество попыток.',
                details,
              );
              throw error;
            }

            await wait(RETRY_DELAY_MS);
          }
        }

        return pool;
      },
    },
  ],
  exports: [PG_POOL],
})
export class DatabaseModule implements OnModuleDestroy {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onModuleDestroy() {
    await this.pool.end();
  }
}
