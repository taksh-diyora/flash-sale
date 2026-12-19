const { randomUUID } = require('crypto');

class OrderBuilder{
    constructor() {
        this.userId = null;
        this.items = [];
        this.idempotencyKey = null;
        this.expiryMinutes = null;
    }

    forUser(userId){
        this.userId = userId;
        return this;
    }

    addItem(productId, quantity, unitPriceCents){
        this.items.push({ productId, quantity, unitPriceCents });
        return this;
    }

    withIdempotencyKey(key){
        this.idempotencyKey = key;
        return this;
    }

    expiresIn(minutes){
        this.expiryMinutes = minutes;
        return this;
    }

    build(){
        if(!this.userId){
            throw new TypeError('Order requires a userId');
        }
        if(this.items.length === 0){
            throw new TypeError('Order requires at least one item');
        }
        if(!this.idempotencyKey){
            throw new TypeError('Order requires an idempotency key');
        }
        if(!Number.isFinite(this.expiryMinutes) || this.expiryMinutes <= 0){
            throw new TypeError('Expiry must be a positive number of minutes');
        }
        if(this.items.some(item =>
            item.productId === null ||
            item.productId === undefined ||
            item.productId === '' ||
            !Number.isSafeInteger(item.quantity) ||
            item.quantity <= 0 ||
            !Number.isSafeInteger(item.unitPriceCents) ||
            item.unitPriceCents < 0
        )){
            throw new TypeError('Items require a productId, positive safe-integer quantity, and non-negative safe-integer price');
        }

        const createdAt = new Date();
        const totalCents = this.items.reduce((total, item) => total + item.quantity * item.unitPriceCents, 0);
        
        if(!Number.isSafeInteger(totalCents)){
            throw new TypeError('Order total exceeds the safe integer range');
        }

        return {
            id : randomUUID(),
            userId : this.userId,
            items : this.items.map(item => ({ ...item})),
            idempotencyKey : this.idempotencyKey,
            totalCents,
            status : 'PENDING',
            createdAt,
            expiresAt : new Date(createdAt.getTime() + this.expiryMinutes * 60 * 1000),
        };
    }
}

module.exports = { OrderBuilder };