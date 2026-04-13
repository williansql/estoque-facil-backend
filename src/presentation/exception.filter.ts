import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class ProblemDetailsExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal Server Error';
    let detail = 'An unexpected error occurred.';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse() as any;
      
      title = exceptionResponse.error || exceptionResponse.message || 'Error executing request';
      detail = exceptionResponse.message instanceof Array 
                 ? exceptionResponse.message.join(', ') 
                 : (exceptionResponse.message || exception.message);
    } else if (exception instanceof Error) {
      // DDD domain exceptions usually throw native Error
      status = HttpStatus.UNPROCESSABLE_ENTITY; // Ex: Business rule violated 422
      title = 'Unprocessable Entity / Business Rule Violation';
      detail = exception.message;
    }

    // RFC 7807 Format
    const problemDetails = {
      type: `https://httpstatuses.io/${status}`,
      title,
      status,
      detail,
      instance: request.url,
      timestamp: new Date().toISOString(),
      // Extensions: no stack traces!
    };

    response
      .status(status)
      .header('Content-Type', 'application/problem+json')
      .json(problemDetails);
  }
}
