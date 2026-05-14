
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS brand (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    country VARCHAR(50) DEFAULT 'Korea'
);


CREATE TABLE IF NOT EXISTS product (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    brand_id INTEGER REFERENCES brand(id),
    category VARCHAR(100),
    stock INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS basket (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES product(id) ON DELETE CASCADE,
    quantity INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW()
);


INSERT INTO brand (name, description, country) VALUES
('COSRX', 'Корейский бренд с фокусом на уходе за проблемной кожей', 'Korea'),
('Innisfree', 'Натуральная косметика с ингредиентами с острова Чеджу', 'Korea'),
('Laneige', 'Увлажняющий уход, специализируется на водном балансе кожи', 'Korea'),
('Some By Mi', 'Бренд с AHA/BHA составами для борьбы с несовершенствами', 'Korea'),
('TONYMOLY', 'Игривый бренд с эффективными формулами', 'Korea'),
('Etude House', 'Милый женственный бренд с широкой линейкой средств', 'Korea');


INSERT INTO product (name, description, price, brand_id, category, stock, image_url) VALUES
('Advanced Snail 96 Mucin Power Essence', 'Эссенция с 96% муцином улитки. Восстанавливает кожу, убирает следы от акне, увлажняет. Текстура — скользкая и лёгкая.', 1890.00, 1, 'Эссенции', 50, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80'),
('Aloe Vera Soothing Gel', 'Гель с алоэ вера 92%. Успокаивает кожу после солнца, снимает раздражение. Можно использовать как маску.', 690.00, 1, 'Гели', 80, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400&q=80'),
('Jeju Orchid Eye Cream', 'Крем для зоны вокруг глаз с экстрактом орхидеи с Чеджу. Уменьшает морщинки и тёмные круги.', 1450.00, 2, 'Кремы', 30, 'https://images.unsplash.com/photo-1586495777744-4e6232bf2219?w=400&q=80'),
('Green Tea Seed Serum', 'Сыворотка с экстрактом зелёного чая. 70% зелёного чая вместо воды. Для жирной и комбинированной кожи.', 2100.00, 2, 'Сыворотки', 45, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80'),
('Water Sleeping Mask', 'Ночная маска с запатентованным комплексом SLEEPSCENT. Просто нанеси на ночь и смой утром.', 1750.00, 3, 'Маски', 60, 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&q=80'),
('Lip Sleeping Mask', 'Ночная маска для губ с ароматом ягод. Питает и восстанавливает губы пока ты спишь.', 890.00, 3, 'Маски', 100, 'https://images.unsplash.com/photo-1586495777744-4e6232bf2219?w=400&q=80'),
('AHA-BHA-PHA 30 Days Miracle Toner', 'Тонер с тремя видами кислот. Выравнивает тон, сужает поры, убирает несовершенства за 30 дней.', 1320.00, 4, 'Тоники', 70, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400&q=80'),
('Miracle Tox Cream', 'Крем с пептидами и гиалуроновой кислотой. Разглаживает кожу и придаёт упругость.', 1980.00, 4, 'Кремы', 25, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80'),
('Magic Food Banana Sleeping Pack', 'Ночная маска-пак с бананом. Питает и осветляет кожу. Упаковка в форме банана — очень милая.', 750.00, 5, 'Маски', 90, 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&q=80'),
('Peach Punch Tint', 'Тинт для губ с ароматом персика. Стойкий, не сушит губы. Оттенок — нюдовый персиковый.', 520.00, 5, 'Макияж', 150, 'https://images.unsplash.com/photo-1586495777744-4e6232bf2219?w=400&q=80'),
('My Lash Serum', 'Сыворотка для роста ресниц и бровей. Видимый результат через 4-6 недель.', 1100.00, 6, 'Сыворотки', 40, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400&q=80'),
('Moistfull Collagen Cream', 'Крем с супер-коллагеном. Глубоко увлажняет и подтягивает кожу. Подходит для любого типа кожи.', 1650.00, 6, 'Кремы', 55, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80');


INSERT INTO users (name, email, password, role) VALUES
('Администратор', 'admin@koreanbeauty.ru', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'admin');

