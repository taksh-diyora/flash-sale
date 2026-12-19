const { createAlwaysApproveGateway } = require('./alwaysApproveGateway');
const { createRandomFailureGateway } = require('./randomFailureGateway');
const { PaymentGatewayNotFoundError } = require('../../errors/paymentErrors');

const registry = {
    always_approve: () => createAlwaysApproveGateway(),
    random_failure: (config) => createRandomFailureGateway(config.failureRate),
}

function gatewayFromConfig(config){
    const gatewayName = config.PAYMENT_GATEWAY;

    if(!Object.prototype.hasOwnProperty.call(registry, gatewayName)){
        throw new PaymentGatewayNotFoundError(gatewayName);
    }

    return registry[gatewayName](config);
}

module.exports = { gatewayFromConfig };