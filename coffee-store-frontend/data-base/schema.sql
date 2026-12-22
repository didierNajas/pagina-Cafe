-- Create and select the coffee_store_db database before applying this schema.

CREATE TABLE users (
    id_user BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    state_active BOOLEAN NOT NULL DEFAULT TRUE,
    role VARCHAR(20) NOT NULL DEFAULT 'CLIENT'
);

CREATE TABLE categories (
    id_categorie SERIAL PRIMARY KEY,
    toasting_type VARCHAR(50) NOT NULL,
    region_origin VARCHAR(100) NOT NULL,
    presentation VARCHAR(50) NOT NULL,
    CONSTRAINT categories_toasting_type_check
        CHECK (toasting_type IN ('Tostado Claro', 'Tostado Medio', 'Tostado Oscuro')),
    CONSTRAINT categories_region_origin_check
        CHECK (region_origin IN (
            'Antioquia', 'Boyacá', 'Caldas', 'Cauca', 'Cesar - Guajira',
            'Cundinamarca', 'Huila', 'Magdalena', 'Nariño', 'Norte de Santander',
            'Quindío', 'Risaralda', 'Santander', 'Tolima', 'Valle del Cauca'
        )),
    CONSTRAINT categories_presentation_check
        CHECK (presentation IN ('Molido', 'Grano'))
);

CREATE TABLE products (
    id_product BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL CHECK (stock >= 0),
    categorie_id INTEGER NOT NULL REFERENCES categories(id_categorie) ON DELETE RESTRICT,
    image VARCHAR(2048),
    origin VARCHAR(100) NOT NULL,
    roast VARCHAR(20) NOT NULL CHECK (roast IN ('LIGHT', 'MEDIUM', 'DARK')),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
    id_order BIGSERIAL PRIMARY KEY,
    state_order VARCHAR(50) NOT NULL
        CHECK (state_order IN ('En proceso', 'Pendiente Entrega', 'Entregado', 'Cancelado')),
    subtotal NUMERIC(10, 2) NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    order_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id BIGINT NOT NULL REFERENCES users(id_user) ON DELETE RESTRICT
);

CREATE TABLE order_items (
    id_order_item BIGSERIAL PRIMARY KEY,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    order_id BIGINT NOT NULL REFERENCES orders(id_order) ON DELETE RESTRICT,
    product_id BIGINT NOT NULL REFERENCES products(id_product) ON DELETE RESTRICT
);

CREATE TABLE payments (
    id_payment BIGSERIAL PRIMARY KEY,
    transaction_number VARCHAR(100) NOT NULL UNIQUE
        CHECK (transaction_number ~ '^[A-Za-z0-9\-_\.]+$'),
    transaction_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    transaction_status VARCHAR(100) NOT NULL
        CHECK (transaction_status IN ('Aprobado', 'En proceso', 'Rechazado', 'Cancelado')),
    order_id BIGINT NOT NULL UNIQUE REFERENCES orders(id_order) ON DELETE RESTRICT
);
