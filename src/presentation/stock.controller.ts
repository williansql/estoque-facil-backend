import { Controller, Post, Body, Get, Param, BadRequestException } from '@nestjs/common';
import { CreateCategoryUseCase, CreateCategoryDto } from '../application/create-category.usecase';
import { CreateProductUseCase, CreateProductDto } from '../application/create-product.usecase';
import { RegisterInventoryEntryUseCase, RegisterInventoryEntryDto } from '../application/register-inventory-entry.usecase';
import { RegisterInventoryExitUseCase, RegisterInventoryExitDto } from '../application/register-inventory-exit.usecase';

@Controller()
export class StockController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly registerInventoryEntryUseCase: RegisterInventoryEntryUseCase,
    private readonly registerInventoryExitUseCase: RegisterInventoryExitUseCase
  ) {}

  @Post('categories')
  async createCategory(@Body() body: CreateCategoryDto) {
    const category = await this.createCategoryUseCase.execute(body);
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      createdAt: category.createdAt
    };
  }

  @Post('products')
  async createProduct(@Body() body: CreateProductDto) {
    const product = await this.createProductUseCase.execute(body);
    return {
      id: product.id,
      categoryId: product.categoryId,
      name: product.name,
      description: product.description,
      code: product.code,
      barcode: product.barcode,
      brand: product.brand,
      variation: product.variation,
      unitMeasure: product.unitMeasure,
      stockQuantity: product.stockQuantity,
      price: product.price,
      isActive: product.isActive,
      createdAt: product.createdAt
    };
  }

  @Post('stock/entry')
  async registerEntry(@Body() body: {
    productId: string;
    quantity: number;
    unitPrice: number;
    expirationDate?: string;
    serialNumber?: string;
    batch?: string;
    auditNotes?: string;
  }) {
    // Basic formatting
    const dto: RegisterInventoryEntryDto = {
      ...body,
      expirationDate: body.expirationDate ? new Date(body.expirationDate) : undefined
    };
    const movement = await this.registerInventoryEntryUseCase.execute(dto);
    return {
      id: movement.id,
      type: movement.type,
      quantity: movement.quantity,
      unitPrice: movement.unitPrice
    };
  }

  @Post('stock/exit')
  async registerExit(@Body() body: RegisterInventoryExitDto) {
    const movement = await this.registerInventoryExitUseCase.execute(body);
    return {
      id: movement.id,
      type: movement.type,
      quantity: movement.quantity
    };
  }
}
