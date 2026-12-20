const { assertPaymentGateway } = require('../../../src/domain/gateways/paymentGateway');

describe('assertPaymentGateway', () => {
    test('rejects an object without charge()', () => {
        expect(() => assertPaymentGateway({})).toThrow(TypeError);
    });

    test('rejects an object whose charge is not a function', () => {
        expect(() => assertPaymentGateway({ charge: 'not a function' })).toThrow(TypeError);
    });

    test('accepts the object with charge()', () => {
        const gateway = {charge : async () => 'SUCCESS'};
        expect(assertPaymentGateway(gateway)).toBe(gateway);
    });
});