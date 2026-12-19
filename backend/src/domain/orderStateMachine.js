const { InvalidTransitionError } = require('../errors/orderErrors')

const ALLOWED = {
    PENDING : new Set(['PAID', 'CANCELLED', 'EXPIRED']),
    PAID : new Set([]),
    CANCELLED : new Set([]),
    EXPIRED : new Set([])
};

const RELEASE_STOCK_ON = new Set(['CANCELLED', 'EXPIRED']);

function transition(order, newStatus){
    if(!ALLOWED[order.status]?.has(newStatus)){
        throw new InvalidTransitionError(order.status, newStatus);
    }

    const oldStatus = order.status;
    order.status = newStatus;

    if(RELEASE_STOCK_ON.has(newStatus)){
        // releaseReservedStock(order);
    }

    // recordEvent(order.id, oldStatus, newStatus, new Date().toISOString());
}

module.exports = { transition };