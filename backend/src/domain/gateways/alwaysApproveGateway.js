const { assertPaymentGateway } = require('./paymentGateway');

function createAlwaysApproveGateway(){
    return assertPaymentGateway({
        async charge(orderId, amountCents, idempotencyKey){
            return 'SUCCESS';
        },
    });
}

module.exports = { createAlwaysApproveGateway };