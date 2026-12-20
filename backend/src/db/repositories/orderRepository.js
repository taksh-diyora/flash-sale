const orderBuilder = require('../../domain/orderBuilder');
const { pool } = require('../pool');

async function createOrder(userId, idempotencyKey, items){
    const client = await pool.connect();

    try{
        await client.query('BEGIN');

        let totalPriceCents = 0;
        const itemDetails = [];

        for(const { productId, quantity } of items){
            const invResult = await client.query(
                'SELECT quantity FROM inventory WHERE product_id = $1',
                [productId]
            );
            const inventoryRow = invResult.rows[0];

            if(!inventoryRow || inventoryRow.quantity < quantity){
                await client.query('ROLLBACK');
                return { success : false, reason : 'OUT_OF_STOCK' };
            }

            const prodResult = await client.query(
                'SELECT price_cents FROM products WHERE id = $1',
                [productId]
            );
            const unitPriceCents = prodResult.rows[0].price_cents;

            totalPriceCents += unitPriceCents * quantity;
            itemDetails.push({ productId, quantity, unitPriceCents });
        }

        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        const orderResult = await client.query(
            `INSERT INTO orders (user_id, idempotency_key, total_price_cents, expires_at) VALUES ($1, $2, $3, $4) RETURNING id`,
            [userId, idempotencyKey, totalPriceCents, expiresAt]
        );
        const orderId = orderResult.rows[0].id;

        for(const { productId, quantity, unitPriceCents } of itemDetails){
            await client.query(
                `INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents) VALUES ($1, $2, $3, $4)`,
                [orderId, productId, quantity, unitPriceCents]
            );

            await client.query(
                'UPDATE inventory SET quantity = quantity - $1 WHERE product_id = $2',
                [quantity, productId]
            );
        }

        await client.query('COMMIT');
        return { success : true, orderId };
    }catch(err){
        await client.query('ROLLBACK');
        throw err;
    }finally{
        client.release();
    }
}

module.exports = { createOrder };