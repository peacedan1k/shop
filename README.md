# Shop

Микросервисный интернет-магазин на NestJS и TypeORM. Проект в разработке (MVP).

## Возможности

- **Каталог:** категории, продукты, офферы с районами и весом.
- **Бронирование:** оффер можно забронировать на ограниченное время, после истечения срока он снова становится доступен.
- **Загрузка изображений:** файлы проверяются по содержимому, уменьшаются и сохраняются в S3-совместимое хранилище. Непривязанные файлы удаляются по расписанию.
- **Чувствительные данные:** координаты и фото офферов отдаются только после подтверждённой покупки.

## Стек

- NestJS, TypeORM, class-validator, class-transformer
- PostgreSQL, Redis, RabbitMQ
- Garage (S3-совместимое хранилище)
- Docker Compose

## Структура

```
shop/
├── docker-compose.yml     # PostgreSQL, Redis, RabbitMQ, Garage
├── garage/                # конфиг Garage (garage.toml не в репозитории)
├── init/                  # скрипты инициализации PostgreSQL
└── services/
    ├── product/           # категории, продукты, офферы, брони
    ├── image-service/     # загрузка изображений и очистка
    └── auth/              # аутентификация (в разработке)
```

## Статус

| Сервис        | Статус                                                |
|---------------|-------------------------------------------------------|
| product       | CRUD категорий и продуктов, создание офферов          |
| image-service | загрузка, валидация, очистка по cron                  |
| auth          | в разработке                                          |

## Запуск

Требуется Docker, Node.js 20+ и npm.

1. Скопируйте примеры конфигов и заполните своими значениями:

   ```bash
   cp .env.example .env
   cp garage/garage.toml.example garage/garage.toml
   ```

2. Поднимите инфраструктуру:

   ```bash
   docker compose up -d
   ```

3. Инициализируйте хранилище Garage: создайте бакет и ключ доступа (см. ниже) и впишите ключ в `.env`.

4. Запустите сервисы:

   ```bash
   cd services/product && npm install && npm run start:dev
   cd services/image-service && npm install && npm run start:dev
   ```

### Garage: бакет и ключ

```bash
docker exec shop-garage /garage bucket create images
docker exec shop-garage /garage key create image-service-key
docker exec shop-garage /garage bucket allow --read --write --owner images --key image-service-key
```

Ключ и секрет из вывода `key create` сохраните в `.env` (секрет показывается один раз).

## Переменные окружения

Полный список в `.env.example`. Основные:

| Переменная         | Назначение                              |
|--------------------|-----------------------------------------|
| `POSTGRES_USER`    | пользователь PostgreSQL                 |
| `POSTGRES_PASSWORD`| пароль PostgreSQL                       |
| `POSTGRES_DB`      | имя базы данных                         |
| `REDIS_PASSWORD`   | пароль Redis                            |
| `S3_ENDPOINT`      | адрес S3, по умолчанию `http://127.0.0.1:3900` |
| `S3_REGION`        | регион, `garage`                        |
| `S3_BUCKET`        | имя бакета, `images`                    |
| `S3_ACCESS_KEY`    | Key ID ключа Garage                     |
| `S3_SECRET_KEY`    | секрет ключа Garage                     |

## Безопасность

- Файлы `.env` и `garage/garage.toml` содержат секреты и не должны попадать в Git.
- Изображения хранятся в приватном бакете, ссылки выдаются только с проверкой доступа.

## Лицензия

Не указана.