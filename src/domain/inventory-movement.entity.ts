import { Entity } from './base.entity';

export type MovementType = 'ENTRY' | 'EXIT';

export interface InventoryMovementProps {
  productId: string;
  type: MovementType;
  quantity: number;
  unitPrice?: number;
  batch?: string;
  serialNumber?: string;
  expirationDate?: Date;
  sourceBatch?: string;
  auditNotes?: string;
}

export class InventoryMovement extends Entity<InventoryMovementProps> {
  private constructor(props: InventoryMovementProps, id?: string) {
    // Inventory movements are immutable records in DDD, we don't need sync versions
    super(props, id);
  }

  public static create(props: InventoryMovementProps): InventoryMovement {
    return new InventoryMovement(props);
  }

  get productId(): string { return this.props.productId; }
  get type(): MovementType { return this.props.type; }
  get quantity(): number { return this.props.quantity; }
  get unitPrice(): number | undefined { return this.props.unitPrice; }
  get batch(): string | undefined { return this.props.batch; }
  get serialNumber(): string | undefined { return this.props.serialNumber; }
  get expirationDate(): Date | undefined { return this.props.expirationDate; }
  get sourceBatch(): string | undefined { return this.props.sourceBatch; }
  get auditNotes(): string | undefined { return this.props.auditNotes; }
}
