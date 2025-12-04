# HackITAM API

Backend API для управления хакатонами с интеграцией Telegram Mini App.

## Технологии

- FastAPI
- SQLAlchemy 2.0 (async)
- Alembic
- PostgreSQL
- JWT (access + refresh tokens)
- Redis (опционально)
- Docker + docker-compose
- Pydantic

## Быстрый старт

1. Скопируйте `.env.example` в `.env` и заполните необходимые переменные:
   ```bash
   cp .env.example .env
   ```

2. Запустите проект через Docker Compose:
   ```bash
   docker compose up --build
   ```

3. API будет доступно по адресу: http://localhost:8000

4. Документация API: http://localhost:8000/docs

## Структура проекта

```
app/
  api/              # API роутеры
  services/         # Бизнес-логика
  repositories/     # Доступ к данным
  models/           # SQLAlchemy модели
  schemas/          # Pydantic схемы
  core/             # Конфигурация, безопасность, зависимости
  migrations/       # Alembic миграции
```

## Переменные окружения

- `DATABASE_URL` - URL подключения к PostgreSQL
- `SECRET_KEY` - Секретный ключ для JWT
- `TELEGRAM_BOT_TOKEN` - **ОБЯЗАТЕЛЬНО**: Токен Telegram бота для проверки initData и работы Telegram бота. При старте приложение проверяет валидность токена через Telegram Bot API.
- `TELEGRAM_WEBHOOK_URL` - URL для webhook (опционально, по умолчанию используется polling)
- `REDIS_URL` - URL подключения к Redis (опционально)

**Важно**: `TELEGRAM_BOT_TOKEN` должен быть установлен в `.env` файле. Приложение не запустится корректно без валидного токена бота.

## Telegram Bot

Приложение включает в себя Telegram бота, который работает через polling (по умолчанию) или webhook.

### Доступные команды бота:
- `/start` - Начать работу с ботом
- `/help` - Список команд
- `/profile` - Информация о профиле пользователя
- `/hackathons` - Список доступных хакатонов
- `/myteam` - Информация о команде
- `/notifications` - Непрочитанные уведомления

### Webhook (опционально)

Для использования webhook вместо polling:
1. Установите `TELEGRAM_WEBHOOK_URL` в `.env` (например: `https://yourdomain.com/telegram/webhook`)
2. Бот автоматически установит webhook при старте
3. Убедитесь, что ваш сервер доступен из интернета и имеет SSL сертификат

## Миграции

Миграции запускаются автоматически при старте контейнера. Для ручного запуска:

```bash
docker compose exec backend alembic upgrade head
```

Создание новой миграции:

```bash
docker compose exec backend alembic revision --autogenerate -m "Описание изменений"
```

## API Endpoints

### Аутентификация
- `POST /auth/generate-code` - Генерация кода верификации для Telegram username
- `POST /auth/verify-code` - Верификация кода и получение токенов (access + refresh)
- `POST /auth/telegram/verify` - Верификация Telegram Mini App initData (legacy)
- `POST /auth/refresh` - Обновление access token с помощью refresh token

### Пользователь
- `GET /users/me` - Получить текущего пользователя
- `PATCH /users/me` - Обновить профиль

### Хакатоны
- `GET /hackathons` - Список опубликованных хакатонов
- `GET /hackathons/{id}` - Детали хакатона
- `POST /hackathons` - Создать хакатон (organizer)
- `PATCH /hackathons/{id}` - Обновить хакатон (organizer)

### Анкета участника
- `GET /hackathons/{id}/me/profile` - Получить свою анкету
- `POST /hackathons/{id}/me/profile` - Создать анкету
- `PATCH /hackathons/{id}/me/profile` - Обновить анкету
- `GET /hackathons/{id}/participants` - Поиск участников

### Команды
- `GET /hackathons/{id}/teams` - Список команд
- `POST /hackathons/{id}/teams` - Создать команду
- `GET /teams/{team_id}` - Детали команды
- `PATCH /teams/{team_id}` - Обновить команду (капитан)
- `GET /hackathons/{id}/teams/my` - Моя команда

### Приглашения
- `POST /teams/{team_id}/invitations` - Отправить приглашение
- `GET /me/invitations` - Мои приглашения
- `POST /invitations/{id}/accept` - Принять приглашение
- `POST /invitations/{id}/reject` - Отклонить приглашение

### Заявки на вступление
- `POST /teams/{team_id}/join-requests` - Подать заявку
- `GET /teams/{team_id}/join-requests` - Заявки команды (капитан)
- `POST /join-requests/{id}/approve` - Одобрить заявку
- `POST /join-requests/{id}/reject` - Отклонить заявку

### Уведомления
- `GET /me/notifications` - Мои уведомления
- `POST /notifications/{id}/read` - Отметить как прочитанное

### Организатор
- `GET /hackathons/{id}/participants/all` - Все участники
- `GET /hackathons/{id}/teams/all` - Все команды
- `GET /hackathons/{id}/participants/unassigned` - Неприсвоенные участники
- `POST /hackathons/{id}/assign` - Назначить участника в команду
- `GET /hackathons/{id}/stats/summary` - Статистика
- `GET /hackathons/{id}/stats/skills` - Статистика по навыкам
- `GET /hackathons/{id}/export/teams.csv` - Экспорт команд в CSV

