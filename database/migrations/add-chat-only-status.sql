-- Добавление статуса 'chat_only' для бронирований, созданных только для чата
ALTER TYPE booking_status ADD VALUE 'chat_only';

-- Комментарий к новому статусу
COMMENT ON TYPE booking_status IS 'Статусы бронирования: pending, confirmed, in_progress, completed, cancelled, disputed, chat_only'; 