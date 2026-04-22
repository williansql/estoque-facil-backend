import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IProductRepository } from '../domain/repositories';
import { InventoryMovement } from '../domain/inventory-movement.entity';

export class RegisterInventoryEntryDto {
  productId: string;
  quantity: number;
  unitPrice: number;
  expirationDate?: Date;
  serialNumber?: string;
  batch?: string;
  auditNotes?: string;
}

@Injectable()
export class RegisterInventoryEntryUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository
  ) {}

  async execute(dto: RegisterInventoryEntryDto): Promise<InventoryMovement> {
    const product = await this.productRepository.findById(dto.productId);
    
    if (!product) {
      throw new NotFoundException('Produto não encontrado.');
    }

    const movement = product.registerEntry({
      quantity: dto.quantity,
      unitPrice: dto.unitPrice,
      batch: dto.batch,
      serialNumber: dto.serialNumber,
      expirationDate: dto.expirationDate,
      auditNotes: dto.auditNotes
    });

    await this.productRepository.saveWithMovement(product, movement);

    return movement;
  }
}
