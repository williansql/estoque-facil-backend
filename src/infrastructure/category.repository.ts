import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ICategoryRepository } from '../domain/repositories';
import { Category } from '../domain/category';

@Injectable()
export class PrismaCategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Category | null> {
    const data = await this.prisma.category.findUnique({ where: { id } });
    if (!data) return null;

    return Category.reconstruct(
      {
        name: data.name,
        description: data.description || undefined
      },
      data.id,
      data.created_at,
      data.updated_at,
      data.deleted_at,
      data.sync_status as any,
      data.version
    );
  }

  async findAll(): Promise<Category[]> {
    const data = await this.prisma.category.findMany();
    return data.map(d => Category.reconstruct(
      {
        name: d.name,
        description: d.description || undefined
      },
      d.id,
      d.created_at,
      d.updated_at,
      d.deleted_at,
      d.sync_status as any,
      d.version
    ));
  }

  async save(category: Category): Promise<void> {
    const exists = await this.prisma.category.findUnique({ where: { id: category.id } });

    if (exists) {
      await this.prisma.category.update({
        where: { id: category.id },
        data: {
          name: category.name,
          description: category.description,
          updated_at: category.updatedAt,
          sync_status: category.syncStatus,
          version: category.version,
          deleted_at: category.deletedAt
        }
      });
    } else {
      await this.prisma.category.create({
        data: {
          id: category.id,
          name: category.name,
          description: category.description,
          created_at: category.createdAt,
          updated_at: category.updatedAt,
          sync_status: category.syncStatus,
          version: category.version
        }
      });
    }
  }
}
