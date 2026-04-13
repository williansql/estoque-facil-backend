import { Entity } from './base.entity';

export type DeliveryStatus = 'PENDING' | 'PREPARING' | 'EN_ROUTE' | 'DELIVERED' | 'FAILED';

export interface DeliveryProps {
  orderId: string;
  addressId: string;
  driverId?: string | null;
  status: DeliveryStatus;
  dispatchedAt?: Date | null;
  deliveredAt?: Date | null;
}

export class Delivery extends Entity<DeliveryProps> {
  private constructor(props: DeliveryProps, id?: string) {
    super(props, id);
  }

  public static create(
    props: Omit<DeliveryProps, 'status' | 'dispatchedAt' | 'deliveredAt'>,
    id?: string
  ): Delivery {
    return new Delivery({
      ...props,
      status: 'PENDING',
      dispatchedAt: null,
      deliveredAt: null,
    }, id);
  }

  // --- State Machine Invariants ---

  public prepare(): void {
    if (this.props.status !== 'PENDING') {
      throw new Error(`Cannot transition from ${this.props.status} to PREPARING.`);
    }
    this.props.status = 'PREPARING';
    this.markAsUpdated();
  }

  public dispatch(driverId: string): void {
    if (this.props.status !== 'PREPARING') {
      throw new Error(`Cannot transition from ${this.props.status} to EN_ROUTE.`);
    }
    
    this.props.driverId = driverId;
    this.props.status = 'EN_ROUTE';
    this.props.dispatchedAt = new Date();
    this.markAsUpdated();
  }

  public deliver(): void {
    if (this.props.status !== 'EN_ROUTE') {
      throw new Error(`Cannot transition from ${this.props.status} to DELIVERED.`);
    }

    this.props.status = 'DELIVERED';
    this.props.deliveredAt = new Date();
    this.markAsUpdated();
  }

  public fail(): void {
    if (this.props.status === 'DELIVERED') {
      throw new Error("Cannot fail a delivery that was already delivered.");
    }
    
    this.props.status = 'FAILED';
    this.markAsUpdated();
  }

  get status(): DeliveryStatus {
    return this.props.status;
  }
}
