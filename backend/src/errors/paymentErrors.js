const { DomainError } = require('./baseError');

class PaymentGatewayNotFoundError extends DomainError{
    constructor(gatewayName){
        super(
            `Payment gateway "${gatewayName}" is not registered.`,
            'PAYMENT_GATEWAY_NOT_FOUND'
        );
        this.gatewayName = gatewayName;
    }
}

module.exports = { PaymentGatewayNotFoundError };