-- SQL скрипт для создания таблицы заказов в Supabase
-- Выполните этот скрипт в SQL Editor вашего проекта Supabase

-- Создание таблицы orders
CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    fio TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Создание индекса для быстрого поиска по email
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);

-- Создание индекса для быстрого поиска по дате создания
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

-- Включение Row Level Security (RLS)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Политика для вставки данных (разрешаем всем вставлять данные)
CREATE POLICY "Allow public insert" ON orders
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Политика для чтения данных (разрешаем только аутентифицированным пользователям читать)
-- Если хотите, чтобы все могли читать, используйте: TO anon, authenticated
CREATE POLICY "Allow authenticated read" ON orders
    FOR SELECT
    TO authenticated
    USING (true);

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для автоматического обновления updated_at
CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

