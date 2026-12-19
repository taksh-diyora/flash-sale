const { assertPaymentGateway } = require('./paymentGateway');

function createRandomFailureGateway(failureRate = 0.2){
    return assertPaymentGateway({
        async charge(orderId, amountCents, idempotencyKey){
            return Math.random() > failureRate ? 'SUCCESS' : 'DECLINED';
        },
    });
}

module.exports = { createRandomFailureGateway };