import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import {
  DomainException,
  EntityNotFoundException,
  BusinessRuleException,
  InvalidCredentialsException,
  DuplicateEntityException,
} from '../exceptions/domain.exceptions';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  private readonly domainExceptionMap = new Map<
    abstract new (...args: any[]) => DomainException,
    HttpStatus
  >([
    [EntityNotFoundException, HttpStatus.NOT_FOUND],
    [DuplicateEntityException, HttpStatus.CONFLICT],
    [InvalidCredentialsException, HttpStatus.UNAUTHORIZED],
    [BusinessRuleException, HttpStatus.BAD_REQUEST],
  ]);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Error interno del servidor';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : ((exceptionResponse as Record<string, unknown>).message as
              | string
              | string[]);
    } else if (exception instanceof DomainException) {
      status =
        this.domainExceptionMap.get(
          exception.constructor as abstract new (
            ...args: any[]
          ) => DomainException,
        ) ?? HttpStatus.BAD_REQUEST;
      message = exception.message;
    } else {
      this.logger.error(
        'Unhandled exception',
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const msg = Array.isArray(message) ? message.join(', ') : message;
    const statusCode = Number(status);
    if (statusCode >= 500) {
      this.logger.error(`${statusCode} - ${msg}`);
    } else if (statusCode >= 400) {
      this.logger.warn(`${statusCode} - ${msg}`);
    }

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
