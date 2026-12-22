## Phase 1: Domain Modeling

- New orders start as `PENDING`; they can become `PAID`, `CANCELLED`, or `EXPIRED`. These final states cannot change.
- Payments use a shared gateway contract and a registry to select the gateway from configuration.
- Money is stored in integer cents. Orders are built and validated with `OrderBuilder`.
- Domain-specific errors extend `DomainError` and include an error code.
- Stock release, audit events, and the slow gateway are deferred until their supporting flows are ready.
- The order builder exists but is not yet connected to order creation in the database (see Phase 2).

## Phase 2: Relational Database Design

- Using local Postgres 18 install for development; will containerize in a later phase without changing app code, since connection details are read from env variables.
- Inventory is a separate table from products, not a quantity column on products. Product details (name, description, price) are read-heavy and tolerate staleness/caching/replicas. Inventory count is write-heavy and needs strict locking (SELECT FOR UPDATE, later) for the overselling problem. Mixing them would put a hot, lock-contended column in the same row as cold, rarely-changing data.
- order_items is a separate table (one row per product per order), not a list of product_ids on orders. Allows per-item pricing, foreign keys, and querying by product.
- unit-price-cents is frozen on each order_items row at checkout, not looked up live. An order must reflect what was actually paid, even if the product's price changes later.
- orders.total_price_cents is stored, not recomputed on read. Since item prices are already frozen, recomputing gives the same number every time - no freshness benefit. Safe because order_items is write-once in this flow. Risk : if order_items is ever edited later, total_price_cents must be updated in the same transaction or the two will drift.
- Product creation and its initial inventory insert happen in one transaction, so a product can never exist without a stock row.
- "Out of stock" is an expected business outcome, not an error - createOrder returns { success: false, reason: 'OUT_OF_STOCK' } instead of throwing. Thrown errors are reserved for programmer misuse, not routine checkout outcomes.
- idempotency_key is a UUID column, not plain text. The client must generate a real UUID per checkout attempt; retries reuse the same one.
- createOrder's stock check has no locking yet. This version can oversell under concurrent requests - deliberately left broken, to be fixed with locking in the concurrency phase.
- Builder pattern (OrderBuilder) is not yet wired into createOrder. createOrder validates inline for now; integrating the builder is deferred until request-layer validation is added.
- Inventory concurrency uses an atomic conditional UPDATE (quantity = quantity - $1 WHERE quantity >= $1), not optimistic locking with a version column. One round trip instead of two; Postgres's row-level locking on UPDATE makes the check-and-decrement atomic without extra machinery. rowCount === 0 means insufficient stock. The version column is dropped, since quantity is the only contended field.