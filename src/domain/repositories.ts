import { Order } from './order.entity';
import { Delivery } from './delivery.entity';
import { Product } from './products';
import { Category } from './category';
import { InventoryMovement } from './inventory-movement.entity';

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
  findById(id: string): Promise<Product | null>;
  save(product: Product): Promise<void>;
  saveWithMovement(product: Product, movement: InventoryMovement): Promise<void>;
}

export interface ICategoryRepository {
  findById(id: string): Promise<Category | null>;
  findAll(): Promise<Category[]>;
  save(category: Category): Promise<void>;
}
