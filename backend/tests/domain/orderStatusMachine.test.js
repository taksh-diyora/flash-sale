const { transition } = require('../../src/domain/orderStateMachine');
const { InvalidTransitionError } = require('../../src/errors/orderErrors');

const STATUSES = ['PENDING', 'PAID', 'CANCELLED', 'EXPIRED'];

const LEGAL = [
    ['PENDING', 'PAID'],
    ['PENDING', 'CANCELLED'],
    ['PENDING', 'EXPIRED']
];

function isLegal(from, to){
    return LEGAL.some(([f, t]) => f === from && t === to);
}

describe('illegal transition are rejected', () => {
    for(const from of STATUSES){
        for(const to of STATUSES){
            if(isLegal(from, to)) continue;

            test(`${from} -> ${to} throws ${InvalidTransitionError.name}`, () => {
                const order = {id : 'order_1', status: from};
                expect(() => transition(order, to)).toThrow(InvalidTransitionError);
                expect(order.status).toBe(from);
            });
        }
    }
});

describe('legal transitions succeed', () => {
    for(const [from, to] of LEGAL){
        test(`${from} -> ${to} succeeds.`, () => {
            const order = { id : 'order_1', status : from};
            transition(order, to);
            expect(order.status).toBe(to);
        });
    }
});