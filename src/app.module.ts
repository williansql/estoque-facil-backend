import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { PrismaService } from './infrastructure/prisma.service';
import { PrismaOrderRepository } from './infrastructure/order.repository';
import { PrismaCashSessionRepository } from './infrastructure/cash-session.repository';
import { PrismaProductRepository } from './infrastructure/product.repository';
import { PrismaCategoryRepository } from './infrastructure/category.repository';
import { SyncWorker } from './infrastructure/sync.worker';

import { CreateOrderUseCase } from './application/create-order.usecase';
import { OpenSessionUseCase } from './application/open-session.usecase';
import { CreateCategoryUseCase } from './application/create-category.usecase';
import { CreateProductUseCase } from './application/create-product.usecase';
import { RegisterInventoryEntryUseCase } from './application/register-inventory-entry.usecase';
import { RegisterInventoryExitUseCase } from './application/register-inventory-exit.usecase';

import { OrderController } from './presentation/order.controller';
import { StockController } from './presentation/stock.controller';
import { APP_FILTER } from '@nestjs/core';
import { ProblemDetailsExceptionFilter } from './presentation/exception.filter';

@Module({
  imports: [
    ScheduleModule.forRoot(),
  ],
  controllers: [OrderController, StockController],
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
    {
      provide: 'ICategoryRepository',
      useClass: PrismaCategoryRepository,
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
    {
      provide: CreateCategoryUseCase,
      useFactory: (categoryRepo) => new CreateCategoryUseCase(categoryRepo),
      inject: ['ICategoryRepository'],
    },
    {
      provide: CreateProductUseCase,
      useFactory: (productRepo, categoryRepo) => new CreateProductUseCase(productRepo, categoryRepo),
      inject: ['IProductRepository', 'ICategoryRepository'],
    },
    {
      provide: RegisterInventoryEntryUseCase,
      useFactory: (productRepo) => new RegisterInventoryEntryUseCase(productRepo),
      inject: ['IProductRepository'],
    },
    {
      provide: RegisterInventoryExitUseCase,
      useFactory: (productRepo) => new RegisterInventoryExitUseCase(productRepo),
      inject: ['IProductRepository'],
    },
    
    // Workers
    SyncWorker,
  ],
})
export class AppModule {}
