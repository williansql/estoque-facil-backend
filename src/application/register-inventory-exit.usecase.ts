import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import type { IProductRepository } from '../domain/repositories';
import { InventoryMovement } from '../domain/inventory-movement.entity';
import { InsufficientStockException } from '../domain/products';

export class RegisterInventoryExitDto {
  productId: string;
  quantity: number;
  sourceBatch?: string;
  serialNumber?: string;
  auditNotes?: string;
}

@Injectable()
export class RegisterInventoryExitUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository
  ) {}

  async execute(dto: RegisterInventoryExitDto): Promise<InventoryMovement> {
    const product = await this.productRepository.findById(dto.productId);
    
    if (!product) {
      throw new NotFoundException('Produto não encontrado.');
    }

    try {
      const movement = product.registerExit({
        quantity: dto.quantity,
        sourceBatch: dto.sourceBatch,
        serialNumber: dto.serialNumber,
        auditNotes: dto.auditNotes
      });

      await this.productRepository.saveWithMovement(product, movement);

      return movement;
    } catch (e: any) {
      if (e instanceof InsufficientStockException) {
        throw new BadRequestException(e.message);
      }
      throw e;
    }
  }
}
