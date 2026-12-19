const { DomainError } = require('./baseError');

class InvalidTransitionError extends DomainError{
    constructor(from, to){
        super(`Cannot transition order from ${from} to ${to}.`, 'INVALID_TRANSITION');
        this.from = from;
        this.to = to;
    }
};

// const e = new InvalidTransitionError('EXPIRED', 'PAID');
// console.log(e.name);
// console.log(e.code);
// console.log(e.message);
// console.log(e instanceof Error);
// console.log(e instanceof DomainError);

module.exports = { InvalidTransitionError };