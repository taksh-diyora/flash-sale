CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS products(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK(price_cents > 0),
    sale_starts_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS inventory(
    product_id UUID PRIMARY KEY REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    version INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE
);

CREATE TYPE check_status AS ENUM ('PENDING', 'PAID', 'CANCELLED', 'EXPIRED');

CREATE TABLE IF NOT EXISTS orders(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    status check_status NOT NULL DEFAULT 'PENDING',
    user_id UUID NOT NULL REFERENCES users(id),
    idempotency_key UUID NOT NULL UNIQUE,
    total_price_cents INTEGER NOT NULL CHECK (total_price_cents > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items(
    order_id UUID NOT NULL REFERENCES orders(id),
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_cents INTEGER NOT NULL CHECK(unit_price_cents > 0),
    PRIMARY KEY (order_id, product_id)
);