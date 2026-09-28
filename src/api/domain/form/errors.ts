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
