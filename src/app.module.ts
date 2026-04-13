import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { PrismaService } from './infrastructure/prisma.service';
import { PrismaOrderRepository } from './infrastructure/order.repository';
import { PrismaCashSessionRepository } from './infrastructure/cash-session.repository';
import { PrismaProductRepository } from './infrastructure/product.repository';
import { SyncWorker } from './infrastructure/sync.worker';

import { CreateOrderUseCase } from './application/create-order.usecase';
import { OpenSessionUseCase } from './application/open-session.usecase';

import { OrderController } from './presentation/order.controller';
import { APP_FILTER } from '@nestjs/core';
import { ProblemDetailsExceptionFilter } from './presentation/exception.filter';

@Module({
  imports: [
    ScheduleModule.forRoot(),
  ],
  controllers: [OrderController],
  providers: [
    // Global Exception Filter mapped using internal injection
    {
      provide: APP_FILTER,
      useClass: ProblemDetailsExceptionFilter,
    },

    // Prisma
    PrismaService,

    // Repositories
    {
      provide: 'IOrderRepository',
      useClass: PrismaOrderRepository,
    },
    {
      provide: 'ICashSessionRepository',
      useClass: PrismaCashSessionRepository,
    },
    {
      provide: 'IProductRepository',
      useClass: PrismaProductRepository,
    },

    // UseCases
    {
      provide: 'CreateOrderUseCase',
      useFactory: (orderRepo, productRepo) => new CreateOrderUseCase(orderRepo, productRepo),
      inject: ['IOrderRepository', 'IProductRepository'],
    },
    {
      provide: 'OpenSessionUseCase',
      useFactory: (sessionRepo) => new OpenSessionUseCase(sessionRepo),
      inject: ['ICashSessionRepository'],
    },
    
    // Workers
    SyncWorker,
  ],
})
export class AppModule {}
