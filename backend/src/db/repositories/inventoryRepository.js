const { pool } = require('../pool');

async function getInventory(productId) {
  const result = await pool.query('SELECT * FROM inventory WHERE product_id = $1', [productId]);
  return result.rows[0] ?? null;
}

module.exports = { getInventory };