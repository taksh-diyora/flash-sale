const { pool } = require("../pool");
const { createOrder } = require("../repositories/orderRepository");

const CONCURRENT_REQUESTS = 500;
const STARTING_STOCK = 25;

async function setup() {
  const userResult = await pool.query(
    `INSERT INTO users (email) VALUES ($1) RETURNING id`,
    [`loadtest-${crypto.randomUUID()}@example.com`]
  );
  const userId = userResult.rows[0].id;

  const productResult = await pool.query(
    `INSERT INTO products (name, price_cents) VALUES ($1, $2) RETURNING id`,
    ['Load Test Product', 1000]
  );
  const productId = productResult.rows[0].id;

  await pool.query(
    `INSERT INTO inventory (product_id, quantity) VALUES ($1, $2)`,
    [productId, STARTING_STOCK]
  );

  return { userId, productId };
}

async function cleanup(userId, productId) {
  await pool.query(
    `DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = $1)`,
    [userId]
  );
  await pool.query(`DELETE FROM orders WHERE user_id = $1`, [userId]);
  await pool.query(`DELETE FROM inventory WHERE product_id = $1`, [productId]);
  await pool.query(`DELETE FROM products WHERE id = $1`, [productId]);
  await pool.query(`DELETE FROM users WHERE id = $1`, [userId]);
}

async function main() {
  const { userId, productId } = await setup();

  try {
    const requests = [];
    for (let i = 0; i < CONCURRENT_REQUESTS; i++) {
      requests.push(
        createOrder(userId, crypto.randomUUID(), [{ productId, quantity: 1 }])
      );
    }

    const results = await Promise.allSettled(requests);

    let succeeded = 0, outOfStock = 0, unexpected = 0;
    for (const r of results) {
      if (r.status === 'fulfilled') {
        if (r.value.success) succeeded++;
        else if (r.value.reason === 'OUT_OF_STOCK') outOfStock++;
        else unexpected++;
      } else {
        unexpected++;
        console.error('Unexpected failure:', r.reason);
      }
    }

    const finalInventory = await pool.query(
      'SELECT quantity FROM inventory WHERE product_id = $1',
      [productId]
    );

    console.log({ succeeded, outOfStock, unexpected, finalInventoryQuantity: finalInventory.rows[0].quantity });

  } finally {
    await cleanup(userId, productId);
    await pool.end();
  }
}

main();