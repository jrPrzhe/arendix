# ER-диаграмма платформы аренды декоративных элементов

## Описание диаграммы

Данная ER-диаграмма отображает структуру базы данных для платформы аренды декоративных элементов между частными лицами и профессионалами.

## Основные сущности

- **Users** - пользователи системы (продавцы, клиенты, администраторы)
- **Categories** - категории товаров
- **Products** - товары для аренды
- **Bookings** - бронирования/аренда
- **Payments** - платежи
- **Messages** - сообщения между пользователями
- **Reviews** - отзывы
- **AdminLogs** - логи административных действий

## ER-диаграмма

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        enum role
        enum status
        varchar first_name
        varchar last_name
        varchar phone
        text avatar_url
        text address
        varchar city
        varchar postal_code
        varchar country
        text bio
        decimal rating
        int total_reviews
        boolean email_verified
        boolean phone_verified
        boolean identity_verified
        boolean notifications_enabled
        varchar language
        varchar timezone
        timestamp created_at
        timestamp updated_at
        timestamp last_login_at
    }

    CATEGORIES {
        uuid id PK
        varchar name
        varchar slug UK
        text description
        text icon_url
        uuid parent_id FK
        int sort_order
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    PRODUCTS {
        uuid id PK
        uuid seller_id FK
        uuid category_id FK
        varchar title
        text description
        enum status
        decimal price_per_day
        decimal price_per_week
        decimal price_per_month
        decimal deposit_amount
        varchar condition
        text dimensions
        decimal weight
        varchar weight_unit
        text pickup_address
        varchar pickup_city
        decimal pickup_latitude
        decimal pickup_longitude
        int min_rental_days
        int max_rental_days
        int advance_booking_days
        int views_count
        int favorites_count
        int total_rentals
        decimal rating
        timestamp created_at
        timestamp updated_at
    }

    PRODUCT_IMAGES {
        uuid id PK
        uuid product_id FK
        text image_url
        varchar alt_text
        int sort_order
        boolean is_primary
        timestamp created_at
    }

    BOOKINGS {
        uuid id PK
        uuid product_id FK
        uuid client_id FK
        uuid seller_id FK
        date start_date
        date end_date
        int total_days
        decimal daily_rate
        decimal total_amount
        decimal deposit_amount
        decimal service_fee
        enum status
        text pickup_notes
        text return_notes
        time pickup_time
        time return_time
        timestamp created_at
        timestamp updated_at
        timestamp confirmed_at
        timestamp cancelled_at
        timestamp completed_at
    }

    PAYMENTS {
        uuid id PK
        uuid booking_id FK
        uuid payer_id FK
        uuid payee_id FK
        decimal amount
        varchar currency
        enum payment_type
        enum status
        varchar payment_method
        varchar transaction_id
        jsonb gateway_response
        timestamp created_at
        timestamp updated_at
        timestamp processed_at
    }

    MESSAGES {
        uuid id PK
        uuid booking_id FK
        uuid sender_id FK
        uuid receiver_id FK
        varchar subject
        text message_text
        varchar message_type
        boolean is_read
        timestamp read_at
        timestamp created_at
    }

    REVIEWS {
        uuid id PK
        uuid booking_id FK
        uuid reviewer_id FK
        uuid reviewed_id FK
        uuid product_id FK
        int rating
        int cleanliness_rating
        int communication_rating
        int value_rating
        varchar title
        text comment
        boolean is_approved
        boolean is_flagged
        text flagged_reason
        timestamp created_at
        timestamp updated_at
    }

    ADMIN_LOGS {
        uuid id PK
        uuid admin_id FK
        enum action_type
        varchar target_type
        uuid target_id
        text description
        jsonb metadata
        inet ip_address
        text user_agent
        timestamp created_at
    }

    FAVORITES {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        timestamp created_at
    }

    PRODUCT_VIEWS {
        uuid id PK
        uuid product_id FK
        uuid user_id FK
        inet ip_address
        text user_agent
        timestamp viewed_at
    }

    %% Связи между сущностями

    USERS ||--o{ PRODUCTS : "sells"
    USERS ||--o{ BOOKINGS : "books_as_client"
    USERS ||--o{ BOOKINGS : "receives_as_seller"
    USERS ||--o{ PAYMENTS : "pays"
    USERS ||--o{ PAYMENTS : "receives"
    USERS ||--o{ MESSAGES : "sends"
    USERS ||--o{ MESSAGES : "receives"
    USERS ||--o{ REVIEWS : "writes"
    USERS ||--o{ REVIEWS : "receives"
    USERS ||--o{ ADMIN_LOGS : "performs"
    USERS ||--o{ FAVORITES : "has"
    USERS ||--o{ PRODUCT_VIEWS : "views"

    CATEGORIES ||--o{ CATEGORIES : "parent_child"
    CATEGORIES ||--o{ PRODUCTS : "contains"

    PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
    PRODUCTS ||--o{ BOOKINGS : "rented_in"
    PRODUCTS ||--o{ REVIEWS : "reviewed_in"
    PRODUCTS ||--o{ FAVORITES : "favorited_in"
    PRODUCTS ||--o{ PRODUCT_VIEWS : "viewed_in"

    BOOKINGS ||--o{ PAYMENTS : "has"
    BOOKINGS ||--o{ MESSAGES : "has"
    BOOKINGS ||--o{ REVIEWS : "reviewed_in"

    %% Ограничения и индексы
    %% Все таблицы имеют первичные ключи (id)
    %% Все внешние ключи имеют соответствующие индексы
    %% Критические поля имеют дополнительные индексы для производительности
```

## Детальное описание связей

### 1. Пользователи (Users)
- **Роли**: seller (продавец), client (клиент), admin (администратор)
- **Статусы**: active, inactive, banned, pending_verification
- **Связи**: 
  - Один пользователь может быть продавцом многих товаров
  - Один пользователь может делать много бронирований как клиент
  - Один пользователь может получать много бронирований как продавец

### 2. Категории (Categories)
- **Иерархическая структура**: категории могут иметь родительские категории
- **Связи**: одна категория может содержать много товаров

### 3. Товары (Products)
- **Статусы**: active, inactive, draft, moderation
- **Связи**:
  - Принадлежит одному продавцу
  - Принадлежит одной категории
  - Может иметь много изображений
  - Может участвовать во многих бронированиях

### 4. Бронирования (Bookings)
- **Статусы**: pending, confirmed, in_progress, completed, cancelled, disputed
- **Связи**:
  - Связано с одним товаром
  - Связано с одним клиентом
  - Связано с одним продавцом
  - Может иметь много платежей
  - Может иметь много сообщений

### 5. Платежи (Payments)
- **Типы**: rental, deposit, service_fee, penalty
- **Статусы**: pending, processing, completed, failed, refunded
- **Связи**: связан с одним бронированием

### 6. Сообщения (Messages)
- **Связи**: связаны с бронированием, имеют отправителя и получателя

### 7. Отзывы (Reviews)
- **Связи**: связаны с бронированием, товаром, автором и получателем отзыва

### 8. Административные логи (AdminLogs)
- **Связи**: связаны с администратором, который выполнил действие

## Индексы и производительность

### Основные индексы:
- Все первичные ключи (id)
- Все внешние ключи
- Email пользователей
- Статусы товаров и бронирований
- Даты бронирований
- Географические координаты товаров
- Полнотекстовый поиск по товарам

### Специальные индексы:
- GIN индекс для полнотекстового поиска
- GIST индекс для геопространственных запросов
- Частичные индексы для непрочитанных сообщений

## Ограничения целостности

- Проверка email формата
- Проверка рейтингов (1-5)
- Проверка дат бронирования
- Проверка положительных сумм платежей
- Уникальность email пользователей
- Уникальность slug категорий 