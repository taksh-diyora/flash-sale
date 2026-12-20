const { createRandomFailureGateway } = require('../../../src/domain/gateways/randomFailureGateway');

describe('randomFailureGateway', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    })

    test('declines when the random value is below the failure rate', async () => {
        jest.spyOn(Math, 'random').mockReturnValue(0.1);
        const gateway = createRandomFailureGateway(0.2);

        await expect(gateway.charge('order_1', 1000, 'key_1')).resolves.toBe('DECLINED');
    });

    test('succeeds when the random value is above the failure rate', async () => {
        jest.spyOn(Math, 'random').mockReturnValue(0.7);
        const gateway = createRandomFailureGateway(0.2);

        await expect(gateway.charge('order_1', 1000, 'key_1')).resolves.toBe('SUCCESS');
    });

    test('uses the default failure rate when none is provided', async () => {
        jest.spyOn(Math, 'random').mockReturnValue(0.1);
        const gateway = createRandomFailureGateway();

        await expect(gateway.charge('order_1', 1000, 'key_1')).resolves.toBe('DECLINED');
    });
});