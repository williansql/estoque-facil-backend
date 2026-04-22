import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { ICategoryRepository, IProductRepository } from '../domain/repositories';
import { Product } from '../domain/products';

export class CreateProductDto {
  categoryId: string;
  name: string;
  description?: string;
  code: string;
  barcode: string;
  brand?: string;
  variation?: string;
  unitMeasure: string;
  minStock?: number;
  // Note: we can still receive cost, price or assume 0 until entry. The user didn't mention price in "campos de itens devem ser esses".
  // So I'll keep price/cost as 0 or optional for the initial creation if not mapped.
}

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository
  ) {}

  async execute(dto: CreateProductDto): Promise<Product> {
    const category = await this.categoryRepository.findById(dto.categoryId);
    
    if (!category) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    const product = Product.create({
      categoryId: dto.categoryId,
      name: dto.name,
      description: dto.description,
      code: dto.code,
      barcode: dto.barcode,
      brand: dto.brand,
      variation: dto.variation,
      unitMeasure: dto.unitMeasure,
      price: 0,
      cost: 0,
      stockQuantity: 0,
      minStock: dto.minStock || 0,
      isActive: true
    });

    await this.productRepository.save(product);

    return product;
  }
}
