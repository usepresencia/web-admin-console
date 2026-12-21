export class FormNotFoundError extends Error {
    constructor() {
        super('FORM_NOT_FOUND');
        this.name = 'FormNotFoundError';
    }
}

export class FormIdTakenError extends Error {
    constructor() {
        super('FORM_ID_TAKEN');
        this.name = 'FormIdTakenError';
    }
}

export class DomainTakenError extends Error {
    constructor() {
        super('DOMAIN_TAKEN');
        this.name = 'DomainTakenError';
    }
}

export class InvalidBrandError extends Error {
    constructor() {
        super('INVALID_BRAND');
        this.name = 'InvalidBrandError';
    }
}
