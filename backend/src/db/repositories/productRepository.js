const { pool } = require('../pool');

async function getProduct(productId){
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
    return result.rows[0] ?? null;
}

module.exports = { getProduct };