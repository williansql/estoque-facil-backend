import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { IProductRepository } from '../domain/repositories';
import { Product } from '../domain/products';
import { InventoryMovement } from '../domain/inventory-movement.entity';

@Injectable()
export class PrismaProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getProductPriceAndStock(productId: string): Promise<{ price: number; stock: number; } | null> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId }
    });
    
    if (!product) return null;
    
    return {
      price: product.price,
      stock: product.stock_quantity
    };
  }

  async decrementStock(productId: string, quantity: number): Promise<void> {
     await this.prisma.product.update({
        where: { id: productId },
        data: {
           stock_quantity: { decrement: quantity }
        }
     });
  }

  async findById(id: string): Promise<Product | null> {
    const data = await this.prisma.product.findUnique({ where: { id } });
    if (!data) return null;

    return Product.reconstruct(
      {
        categoryId: data.category_id,
        name: data.name,
        description: data.description || undefined,
        code: data.code,
        barcode: data.barcode,
        brand: data.brand || undefined,
        variation: data.variation || undefined,
        unitMeasure: data.unit_measure,
        price: data.price,
        cost: data.cost,
        stockQuantity: data.stock_quantity,
        minStock: data.min_stock,
        isActive: data.is_active
      },
      data.id,
      data.created_at,
      data.updated_at,
      data.deleted_at,
      data.sync_status as any,
      data.version
    );
  }

  async save(product: Product): Promise<void> {
    const exists = await this.prisma.product.findUnique({ where: { id: product.id } });

    const entityData = {
      category_id: product.categoryId,
      name: product.name,
      description: product.description,
      code: product.code,
      barcode: product.barcode,
      brand: product.brand,
      variation: product.variation,
      unit_measure: product.unitMeasure,
      price: product.price,
      cost: product.cost,
      stock_quantity: product.stockQuantity,
      min_stock: product.minStock,
      is_active: product.isActive,
      updated_at: product.updatedAt,
      sync_status: product.syncStatus,
      version: product.version,
      deleted_at: product.deletedAt
    };

    if (exists) {
      await this.prisma.product.update({
        where: { id: product.id },
        data: entityData
      });
    } else {
      await this.prisma.product.create({
        data: {
          id: product.id,
          ...entityData,
          created_at: product.createdAt
        }
      });
    }
  }

  async saveWithMovement(product: Product, movement: InventoryMovement): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: product.id },
        data: {
          price: product.price,
          stock_quantity: product.stockQuantity,
          updated_at: product.updatedAt,
          sync_status: product.syncStatus,
          version: product.version
        }
      });

      await tx.inventoryMovement.create({
        data: {
          id: movement.id,
          product_id: movement.productId,
          type: movement.type,
          quantity: movement.quantity,
          unit_price: movement.unitPrice,
          batch: movement.batch,
          serial_number: movement.serialNumber,
          expiration_date: movement.expirationDate,
          source_batch: movement.sourceBatch,
          audit_notes: movement.auditNotes,
          created_at: movement.createdAt
        }
      });
      
      // Also generate an outbox event so sync works
      await tx.outboxEvent.create({
        data: {
          entity_type: 'PRODUCT',
          entity_id: product.id,
          operation: 'UPDATE',
          payload: JSON.stringify({ stock_quantity: product.stockQuantity, price: product.price })
        }
      });
    });
  }
}
