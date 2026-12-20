const { OrderBuilder } = require('../../src/domain/orderBuilder');

describe('OrderBuilder', () => {
    test('builds an order with a computed total', () => {
        const order = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', 2, 4999)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10)
                            .build();

        expect(order.userId).toBe('user_1');
        expect(order.items).toEqual([
            { productId : 'product_1', quantity : 2, unitPriceCents : 4999},
        ]);
        expect(order.totalCents).toBe(9998);
        expect(order.status).toBe('PENDING');
        expect(order.expiresAt.getTime() - order.createdAt.getTime()).toBe(10 * 60 * 1000);
    });

    test('rejects an item with an empty productId', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('', 1, 4999)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10)
        
        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects a total outside the safe integer range', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', 2, Number.MAX_SAFE_INTEGER)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10)
        
        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects an order without a userId', () => {
        const builder = new OrderBuilder()
                            .addItem('product_1', 1, 4999)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects an order without items', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .withIdempotencyKey('key_1')
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects an order without an idempotency key', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', 1, 4999)
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
        'rejects an invalid expiry duration (%s minutes)',
        (minutes) => {
            const builder = new OrderBuilder()
                                .forUser('user_1')
                                .addItem('product_1', 1, 4999)
                                .withIdempotencyKey('key_1')
                                .expiresIn(minutes);

            expect(() => builder.build()).toThrow(TypeError);
        }
    );

    test('rejects an item without a productId', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem(undefined, 1, 4999)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects an item with a non-positive quantity', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', 0, 4999)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects an item with an unsafe quantity', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', Number.MAX_SAFE_INTEGER + 1, 4999)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects an item with a negative unit price', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', 1, -1)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test('rejects an item with an unsafe unit price', () => {
        const builder = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', 1, Number.MAX_SAFE_INTEGER + 1)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10);

        expect(() => builder.build()).toThrow(TypeError);
    });

    test('adds the totals of multiple items', () => {
        const order = new OrderBuilder()
                            .forUser('user_1')
                            .addItem('product_1', 2, 4999)
                            .addItem('product_2', 1, 1000)
                            .withIdempotencyKey('key_1')
                            .expiresIn(10)
                            .build();

        expect(order.totalCents).toBe(10998);
    });
});