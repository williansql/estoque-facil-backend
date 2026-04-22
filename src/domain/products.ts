import { Entity, SyncStatus } from './base.entity';
import { InventoryMovement } from './inventory-movement.entity';

export class InsufficientStockException extends Error {
  constructor(public currentStock: number, public requestedExit: number) {
    super(`Estoque insuficiente. Estoque atual: ${currentStock}, Quantidade de saída: ${requestedExit}`);
    this.name = 'InsufficientStockException';
  }
}

export interface ProductProps {
  categoryId: string;
  name: string;
  description?: string;
  code: string;
  barcode: string;
  brand?: string;
  variation?: string;
  unitMeasure: string;
  price: number;
  cost: number;
  stockQuantity: number;
  minStock: number;
  isActive: boolean;
}

export class Product extends Entity<ProductProps> {
  private constructor(
    props: ProductProps,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
    deletedAt?: Date | null,
    syncStatus?: SyncStatus,
    version?: number
  ) {
    super(props, id, createdAt, updatedAt, deletedAt, syncStatus, version);
  }

  public static create(props: ProductProps): Product {
    return new Product(props);
  }

  public static reconstruct(
    props: ProductProps,
    id: string,
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date | null,
    syncStatus: SyncStatus,
    version: number
  ): Product {
    return new Product(props, id, createdAt, updatedAt, deletedAt, syncStatus, version);
  }

  get categoryId(): string { return this.props.categoryId; }
  get name(): string { return this.props.name; }
  get description(): string | undefined { return this.props.description; }
  get code(): string { return this.props.code; }
  get barcode(): string { return this.props.barcode; }
  get brand(): string | undefined { return this.props.brand; }
  get variation(): string | undefined { return this.props.variation; }
  get unitMeasure(): string { return this.props.unitMeasure; }
  get price(): number { return this.props.price; }
  get cost(): number { return this.props.cost; }
  get stockQuantity(): number { return this.props.stockQuantity; }
  get minStock(): number { return this.props.minStock; }
  get isActive(): boolean { return this.props.isActive; }

  /**
   * Registra uma entrada, atualizando o estoque atual e alterando o preço para o valor da última entrada.
   */
  public registerEntry(data: {
    quantity: number;
    unitPrice: number;
    batch?: string;
    serialNumber?: string;
    expirationDate?: Date;
    auditNotes?: string;
  }): InventoryMovement {
    if (data.quantity <= 0) {
      throw new Error('Quantidade de entrada deve ser maior que zero.');
    }

    this.props.stockQuantity += data.quantity;
    this.props.price = data.unitPrice;
    
    this.markAsUpdated();

    return InventoryMovement.create({
      productId: this.id,
      type: 'ENTRY',
      quantity: data.quantity,
      unitPrice: data.unitPrice,
      batch: data.batch,
      serialNumber: data.serialNumber,
      expirationDate: data.expirationDate,
      auditNotes: data.auditNotes
    });
  }

  /**
   * Registra uma saída de estoque, subtraindo a quantidade. 
   * Lança exceção se o estoque ficar negativo ou se já for menor/igual a zero.
   */
  public registerExit(data: {
    quantity: number;
    sourceBatch?: string;
    serialNumber?: string;
    auditNotes?: string;
  }): InventoryMovement {
    if (data.quantity <= 0) {
      throw new Error('Quantidade de saída deve ser maior que zero.');
    }

    if (this.props.stockQuantity - data.quantity < 0) {
      throw new InsufficientStockException(this.props.stockQuantity, data.quantity);
    }

    this.props.stockQuantity -= data.quantity;
    
    this.markAsUpdated();

    return InventoryMovement.create({
      productId: this.id,
      type: 'EXIT',
      quantity: data.quantity,
      sourceBatch: data.sourceBatch,
      serialNumber: data.serialNumber,
      auditNotes: data.auditNotes
    });
  }
}
