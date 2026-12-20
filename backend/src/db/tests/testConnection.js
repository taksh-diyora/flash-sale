const { pool } = require('../pool');

async function main(){
    const result = await pool.query('SELECT name, price_cents FROM products');
    console.log(result.rows);
    await pool.end();
}

main().catch((err) => {
    console.log('Connection failed:', err);
    process.exit(1);
});