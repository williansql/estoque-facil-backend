import { OrderType } from '../domain/order.entity';

export class CreateOrderDto {
  sessionId!: string;
  customerId?: string;
  type!: OrderType;
  discount!: number;
  items!: Array<{
    productId: string;
    quantity: number;
  }>;
}
