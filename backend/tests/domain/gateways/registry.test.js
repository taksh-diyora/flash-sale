const { gatewayFromConfig } = require('../../../src/domain/gateways/registry');
const { PaymentGatewayNotFoundError } = require('../../../src/errors/paymentErrors');

describe('gatewayFromConfig', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('creates the always-approve gateway from config', async () => {
        const gateway = gatewayFromConfig({
            PAYMENT_GATEWAY: 'always_approve',
        });

        await expect(gateway.charge('order_1', 1000, 'key_1')).resolves.toBe('SUCCESS');
    });

    test('passes the configured failure rate to the random gateway', async () => {
        jest.spyOn(Math, 'random').mockReturnValue(0.1);

        const gateway = gatewayFromConfig({
            PAYMENT_GATEWAY: 'random_failure',
            failureRate: 0.2,
        });

        await expect(gateway.charge('order_1', 1000, 'key_1')).resolves.toBe('DECLINED');
    });

    test('throws for an unknown gateway name', () => {
        expect(() => gatewayFromConfig({
            PAYMENT_GATEWAY : 'unknown',
        })).toThrow(PaymentGatewayNotFoundError);
    });
});