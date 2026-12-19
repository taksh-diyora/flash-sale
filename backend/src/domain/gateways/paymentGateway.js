const RESULTS = Object.freeze(['SUCCESS', 'DECLINED', 'ERROR']);

function assertPaymentGateway(gateway){
    if(typeof gateway?.charge !== 'function'){
        throw new TypeError(
            'Payment gateway must implement charge(orderId, amountCents, idempotencyKey)'
        );
    }
    return gateway;
}

module.exports = { RESULTS, assertPaymentGateway };