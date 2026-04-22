import { Entity, SyncStatus } from './base.entity';

export interface CategoryProps {
  name: string;
  description?: string;
}

export class Category extends Entity<CategoryProps> {
  private constructor(
    props: CategoryProps,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
    deletedAt?: Date | null,
    syncStatus?: SyncStatus,
    version?: number
  ) {
    super(props, id, createdAt, updatedAt, deletedAt, syncStatus, version);
  }

  public static create(props: CategoryProps): Category {
    return new Category(props);
  }

  public static reconstruct(
    props: CategoryProps,
    id: string,
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date | null,
    syncStatus: SyncStatus,
    version: number
  ): Category {
    return new Category(props, id, createdAt, updatedAt, deletedAt, syncStatus, version);
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string | undefined {
    return this.props.description;
  }
}
