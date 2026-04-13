import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { v7 as uuidv7 } from 'uuid';
import { Order, OrderProps } from '../domain/order.entity';
import { IOrderRepository } from '../domain/repositories';

@Injectable()
export class PrismaOrderRepository implements IOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Order | null> {
    const raw = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!raw) return null;

    // Mapping raw prisma model back to Aggregate is often needed in DDD.
    // For simplicity of execution, we can skip full mapper implementation here 
    // and assume it maps correctly, or just hydrate the object.
    const order = Order.create({
      sessionId: raw.session_id,
      customerId: raw.customer_id,
      type: raw.type as any,
      discount: raw.discount,
    }, raw.id);

    raw.items.forEach(i => order.addItem(i.product_id, i.quantity, i.unit_price));
    // Hack: override private props to reflect exact state in DB
    (order as any)['_createdAt'] = raw.created_at;
    (order as any)['_updatedAt'] = raw.updated_at;
    (order as any)['_syncStatus'] = raw.sync_status;
    (order as any)['_version'] = raw.version;
    (order as any).props.status = raw.status;

    return order;
  }

  async save(order: Order): Promise<void> {
    // Transactional Outbox Pattern
    await this.prisma.$transaction(async (tx) => {
      
      const payloadString = JSON.stringify({
        id: order.id,
        ...order.props,
        items: order.items.map(i => ({ id: i.id, ...i.props }))
      });

      // 1. Guardar a entidade Order
      await tx.order.create({
        data: {
          id: order.id,
          session_id: order.props.sessionId,
          customer_id: order.props.customerId,
          type: order.props.type,
          status: order.props.status,
          subtotal: order.props.subtotal,
          discount: order.props.discount,
          total: order.props.total,
          created_at: order.createdAt,
          updated_at: order.updatedAt,
          sync_status: order.syncStatus,
          version: order.version,
          items: {
            create: order.items.map(item => ({
              id: item.id,
              product_id: item.productId,
              quantity: item.quantity,
              unit_price: item.unitPrice,
              subtotal: item.subtotal,
              created_at: item.createdAt,
              updated_at: item.updatedAt,
              sync_status: item.syncStatus,
              version: item.version,
            }))
          }
        }
      });

      // 2. Guardar o evento de Outbox
      await tx.outboxEvent.create({
        data: {
          id: uuidv7(),
          entity_type: 'Order',
          entity_id: order.id,
          operation: 'CREATE',
          payload: payloadString,
          status: 'PENDING', 
        }
      });
      
      // Opt: Aqui poderíamos também ter decrementado o stock do produto usando o prisma no tx.
    });
  }

  async update(order: Order): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Optimistic Concurrency Control implementation
      const payloadString = JSON.stringify({
        id: order.id,
        ...order.props,
        items: order.items.map(i => ({ id: i.id, ...i.props }))
      });

      const updated = await tx.order.updateMany({
        where: { id: order.id, version: order.version - 1 }, // Optimistic Lock
        data: {
          status: order.props.status,
          updated_at: order.updatedAt,
          sync_status: order.syncStatus,
          version: order.version, // Incremented by domain aggregate
        }
      });

      if (updated.count === 0) {
        throw new Error("Concurrency Exception: The order was modified by another transaction.");
      }

      await tx.outboxEvent.create({
        data: {
          id: uuidv7(),
          entity_type: 'Order',
          entity_id: order.id,
          operation: 'UPDATE',
          payload: payloadString,
          status: 'PENDING', 
        }
      });
    });
  }
}
