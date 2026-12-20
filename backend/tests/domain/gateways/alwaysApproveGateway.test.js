const { createAlwaysApproveGateway } = require('../../../src/domain/gateways/alwaysApproveGateway');

describe('alwaysApproveGateway', () => {
    test('Always success in alwaysApproveGateway', async () => {
        const gateway = createAlwaysApproveGateway();
        await expect(gateway.charge('order_1', 1000, 'key_1')).resolves.toBe('SUCCESS');
    });
});