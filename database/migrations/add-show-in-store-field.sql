-- Добавление поля show_in_store в таблицу products
-- Это поле определяет, отображается ли товар в публичном магазине продавца

ALTER TABLE products 
ADD COLUMN show_in_store BOOLEAN DEFAULT true;

-- Обновляем существующие товары, чтобы они были видны в магазине по умолчанию
UPDATE products 
SET show_in_store = true 
WHERE show_in_store IS NULL;

-- Добавляем комментарий к полю
COMMENT ON COLUMN products.show_in_store IS 'Определяет, отображается ли товар в публичном магазине продавца (true - виден, false - скрыт)'; 