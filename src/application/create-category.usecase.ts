import { Injectable, Inject } from '@nestjs/common';
import type { ICategoryRepository } from '../domain/repositories';
import { Category } from '../domain/category';

export class CreateCategoryDto {
  name: string;
  description?: string;
}

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository
  ) {}

  async execute(dto: CreateCategoryDto): Promise<Category> {
    const category = Category.create({
      name: dto.name,
      description: dto.description
    });

    await this.categoryRepository.save(category);

    return category;
  }
}
