import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { IProductRepository } from '../domain/repositories';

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
}
