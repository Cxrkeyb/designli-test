export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class EntityNotFoundException extends DomainException {
  constructor(entity: string, id: string) {
    super(`${entity} con ID ${id} no encontrado`);
  }
}

export class BusinessRuleException extends DomainException {
  constructor(message: string) {
    super(message);
  }
}

export class InvalidCredentialsException extends DomainException {
  constructor(message = 'Credenciales inválidas') {
    super(message);
  }
}

export class DuplicateEntityException extends DomainException {
  constructor(message: string) {
    super(message);
  }
}
