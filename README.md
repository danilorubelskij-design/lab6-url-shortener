# URL Shortener API (Лабораторна робота № 6)

Сервіс скорочення посилань на Express.js 5 та PostgreSQL, спроєктований за підходом **design-first** (OpenAPI 3.1) і контейнеризований за допомогою Docker Compose.

## Вимоги
- Docker та Docker Compose

## Запуск проєкту з нуля

1. Клонуйте репозиторій і перейдіть у теку проєкту:
   ```bash
   git clone [https://github.com/danilorubelskij-design/lab6-url-shortener.git](https://github.com/danilorubelskij-design/lab6-url-shortener.git)
   cd lab6-url-shortener
   ```

2. Створіть локальний файл `.env` на основі шаблону `.env.sample` та за потреби змініть пароль БД:
   ```bash
   cp .env.sample .env
   ```

3. Зберіть і запустіть контейнери:
   ```bash
   docker compose up --build -d
   ```

4. Перевірте роботу сервісу:
   - Перевірка стану та підключення до БД: `http://localhost:8080/health`
   - Інтерактивна документація Swagger UI: `http://localhost:8080/docs`

## Основні маршрути
- `GET /health` — перевірка стану сервера та бази даних
- `GET /docs` — інтерактивна документація Swagger UI (на основі `openapi.yaml`)
- `GET /api/links` — отримання списку всіх посилань
- `POST /api/links` — створення короткого посилання (автокод або власний `alias`)
- `GET /api/links/:code` — інформація про посилання та лічильник переходів
- `PATCH /api/links/:code` — зміна цільової адреси
- `DELETE /api/links/:code` — видалення посилання
- `GET /:code` — тимчасове перенаправлення (`302 Found`) на оригінальну адресу з підрахунком кліків

## Зупинка
- Зі збереженням даних у базі: `docker compose down`
- З повним очищенням тому бази даних: `docker compose down --volumes`