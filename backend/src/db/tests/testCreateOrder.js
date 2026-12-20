const { createOrder } = require('../repositories/orderRepository');
const { pool } = require('../pool');

async function main() {
  const result = await createOrder(
    'c6cb832d-0f07-44d3-a483-a18a02892901',
    crypto.randomUUID(),
    [{ productId: '3e1cd170-29cc-42be-985a-18f999a4104a', quantity: 100 }]
  );
  console.log(result);
  await pool.end();
}

main().catch((err) => {
  console.error('createOrder test failed:', err);
  process.exit(1);
});