import { Controller, Post, Body, Inject, UseInterceptors } from '@nestjs/common';
import { CreateOrderUseCase } from '../application/create-order.usecase';
import { CreateOrderDto } from './create-order.dto';
import { IdempotencyInterceptor } from './idempotency.interceptor';

@Controller('api/v1/orders')
export class OrderController {
  constructor(
    @Inject('CreateOrderUseCase')
    private readonly createOrderUseCase: CreateOrderUseCase,
  ) {}

  @Post()
  @UseInterceptors(IdempotencyInterceptor)
  async createOrder(@Body() request: CreateOrderDto) {
    const order = await this.createOrderUseCase.execute(request);
    
    // Mapping Domain Entity to DTO simplified
    return {
      id: order.id,
      status: order.props.status,
      total: order.props.total,
      sync_status: order.syncStatus
    };
  }
}
