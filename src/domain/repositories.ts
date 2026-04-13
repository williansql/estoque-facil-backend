import { Order } from './order.entity';
import { Delivery } from './delivery.entity';

export interface IOrderRepository {
  findById(id: string): Promise<Order | null>;
  save(order: Order): Promise<void>;
  update(order: Order): Promise<void>;
}

export interface IDeliveryRepository {
  findById(id: string): Promise<Delivery | null>;
  save(delivery: Delivery): Promise<void>;
  update(delivery: Delivery): Promise<void>;
}

// Para manipular estoques na hora das vendas
export interface IProductRepository {
  decrementStock(productId: string, quantity: number): Promise<void>;
  getProductPriceAndStock(productId: string): Promise<{ price: number, stock: number } | null>;
}
