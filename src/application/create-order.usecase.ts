import { Order, OrderType } from '../domain/order.entity';
import { IOrderRepository, IProductRepository } from '../domain/repositories';

export interface CreateOrderRequest {
  sessionId: string;
  customerId?: string;
  type: OrderType;
  discount: number;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

export class CreateOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly productRepository: IProductRepository,
  ) {}

  public async execute(request: CreateOrderRequest): Promise<Order> {
    // 1. Criar entidade Order
    const order = Order.create({
      sessionId: request.sessionId,
      customerId: request.customerId,
      type: request.type,
      discount: request.discount,
    });

    // 2. Adicionar Itens e validar preços / estoques usando o ProductRepository
    for (const itemReq of request.items) {
      const productData = await this.productRepository.getProductPriceAndStock(itemReq.productId);
      if (!productData) {
        throw new Error(`Product ${itemReq.productId} not found.`);
      }

      if (productData.stock < itemReq.quantity) {
        throw new Error(`Insufficient stock for product ${itemReq.productId}. Available: ${productData.stock}`);
      }

      // Adiciona o item validando as regras de negocio do total
      order.addItem(itemReq.productId, itemReq.quantity, productData.price);
    }

    // 3. Salvar usando transação no repositório (que também criará o Evento Outbox e debitará estoques se acoplado ou feito explicitamente)
    // O Unit of Work / Repository de infra cuidará de salvar o `Order` + Decrementar estoque no mesmo `$transaction`.
    // Por ser DDD, ou passamos a intenção de baixar estoque pra infra, ou a infra propaga eventos de dominio. 
    // Para simplificar a consistência sem UnitOfWork complexo em TS puro, o próprio repository cuida do outbox.
    await this.orderRepository.save(order);

    return order;
  }
}
