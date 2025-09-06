-- Миграция для добавления полей с информацией о компании продавца
-- Дата: 2024-12-19

-- Добавляем новые поля в таблицу users для информации о компании
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_inn VARCHAR(12);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_address TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_phone VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_email VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_website VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_description TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_registration_date DATE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_legal_form VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_ogrn VARCHAR(15);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_kpp VARCHAR(9);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_bank_name VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_bank_account VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_bank_bik VARCHAR(9);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_bank_correspondent_account VARCHAR(20);

-- Добавляем комментарии к новым полям
COMMENT ON COLUMN users.company_inn IS 'ИНН компании продавца';
COMMENT ON COLUMN users.company_name IS 'Название компании продавца';
COMMENT ON COLUMN users.company_address IS 'Юридический адрес компании';
COMMENT ON COLUMN users.company_phone IS 'Телефон компании';
COMMENT ON COLUMN users.company_email IS 'Email компании';
COMMENT ON COLUMN users.company_website IS 'Веб-сайт компании';
COMMENT ON COLUMN users.company_description IS 'Описание деятельности компании';
COMMENT ON COLUMN users.company_registration_date IS 'Дата регистрации компании';
COMMENT ON COLUMN users.company_legal_form IS 'Правовая форма компании (ООО, ИП, АО и т.д.)';
COMMENT ON COLUMN users.company_ogrn IS 'ОГРН компании';
COMMENT ON COLUMN users.company_kpp IS 'КПП компании';
COMMENT ON COLUMN users.company_bank_name IS 'Название банка компании';
COMMENT ON COLUMN users.company_bank_account IS 'Расчетный счет компании';
COMMENT ON COLUMN users.company_bank_bik IS 'БИК банка компании';
COMMENT ON COLUMN users.company_bank_correspondent_account IS 'Корреспондентский счет банка';

-- Создаем индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_users_company_inn ON users(company_inn);
CREATE INDEX IF NOT EXISTS idx_users_company_name ON users(company_name);
CREATE INDEX IF NOT EXISTS idx_users_company_ogrn ON users(company_ogrn);

-- Обновляем схему базы данных
-- (это поле уже должно существовать, но на всякий случай)
ALTER TABLE users ADD COLUMN IF NOT EXISTS store_verified BOOLEAN DEFAULT FALSE;
COMMENT ON COLUMN users.store_verified IS 'Статус верификации магазина администратором';
