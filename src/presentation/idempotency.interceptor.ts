import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpException, HttpStatus } from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../infrastructure/prisma.service';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    
    // Applying only to Non-Safe Methods
    if (method === 'GET' || method === 'OPTIONS') {
       return next.handle();
    }

    const idempotencyKey = request.headers['x-idempotency-key'];

    if (!idempotencyKey) {
      throw new HttpException('X-Idempotency-Key header is requires for mutations.', HttpStatus.BAD_REQUEST);
    }

    // Check if we already processed this key
    const existingRecord = await this.prisma.idempotencyRecord.findUnique({
      where: { idempotency_key: idempotencyKey }
    });

    if (existingRecord) {
      // Returning cached response directly to protect the outbox and database
      const response = context.switchToHttp().getResponse();
      response.status(existingRecord.status);
      
      if (existingRecord.response_body) {
          return of(JSON.parse(existingRecord.response_body));
      } else {
          return of({});
      }
    }

    return next.handle().pipe(
      tap(async (responseBody) => {
         const response = context.switchToHttp().getResponse();
         const status = response.statusCode;
         
         // Salva assíncronamento a chave após sucesso. Num ambiente crítico, 
         // poderia compor o UoW. Mas para fins de web-layer, salvamos ao final.
         try {
           await this.prisma.idempotencyRecord.create({
              data: {
                idempotency_key: idempotencyKey,
                path: url,
                method,
                status,
                response_body: responseBody ? JSON.stringify(responseBody) : null,
              }
           });
         } catch(e) {
           // Ignora erro de chave duplicada ou loga em um logger real
           console.error("Failed to save idempotency key:", e.message);
         }
      }),
    );
  }
}
