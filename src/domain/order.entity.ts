import { Entity } from './base.entity';

export interface OrderItemProps {
  productId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export class OrderItem extends Entity<OrderItemProps> {
  private constructor(props: OrderItemProps, id?: string) {
    super(props, id);
  }

  public static create(props: Omit<OrderItemProps, 'subtotal'>, id?: string): OrderItem {
    const subtotal = props.quantity * props.unitPrice;
    return new OrderItem({ ...props, subtotal }, id);
  }

  get productId(): string {
    return this.props.productId;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get unitPrice(): number {
    return this.props.unitPrice;
  }

  get subtotal(): number {
    return this.props.subtotal;
  }
}

export type OrderType = 'POS' | 'DELIVERY';
export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELED';

export interface OrderProps {
  sessionId: string;
  customerId?: string | null;
  type: OrderType;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  total: number;
  items: OrderItem[];
}

export class Order extends Entity<OrderProps> {
  private constructor(props: OrderProps, id?: string) {
    super(props, id);
    this.validateTotal();
  }

  public static create(
    props: Omit<OrderProps, 'subtotal' | 'total' | 'status' | 'items'>,
    id?: string
  ): Order {
    return new Order(
      {
        ...props,
        status: 'PENDING',
        subtotal: 0,
        discount: props.discount || 0,
        total: 0,
        items: [],
      },
      id,
    );
  }

  // --- Regras de Negócio (Invariants) ---

  private validateTotal(): void {
    const calculatedSubtotal = this.props.items.reduce((acc, item) => acc + item.subtotal, 0);
    this.props.subtotal = calculatedSubtotal;
    const calculatedTotal = calculatedSubtotal - this.props.discount;
    
    // Total cannot be negative
    this.props.total = calculatedTotal > 0 ? calculatedTotal : 0;
  }

  public addItem(productId: string, quantity: number, unitPrice: number): void {
    if (this.props.status !== 'PENDING') {
      throw new Error("Cannot add items to an order that is not PENDING.");
    }
    
    if (quantity <= 0) {
      throw new Error("Quantity must be greater than zero.");
    }

    const item = OrderItem.create({ productId, quantity, unitPrice });
    this.props.items.push(item);
    
    this.validateTotal();
    this.markAsUpdated();
  }

  public applyDiscount(discount: number): void {
    if (this.props.status !== 'PENDING') {
      throw new Error("Cannot apply discount to an order that is not PENDING.");
    }

    if (discount < 0) {
      throw new Error("Discount cannot be negative.");
    }

    this.props.discount = discount;
    this.validateTotal();
    this.markAsUpdated();
  }

  public pay(): void {
    if (this.props.status === 'PAID') {
      throw new Error("Order is already paid.");
    }
    if (this.props.status === 'CANCELED') {
      throw new Error("Cannot pay a canceled order.");
    }
    if (this.props.total <= 0) {
        throw new Error("Cannot pay an order with total 0 or negative.");
    }
    if (this.props.items.length === 0) {
        throw new Error("Cannot pay an order without items.");
    }

    this.props.status = 'PAID';
    this.markAsUpdated();
  }

  public cancel(): void {
    if (this.props.status === 'PAID') {
      throw new Error("Cannot cancel an order that is already paid.");
    }

    this.props.status = 'CANCELED';
    this.markAsUpdated();
  }

  // Gets
  get items(): OrderItem[] {
    return this.props.items;
  }
  
  get total(): number {
      return this.props.total;
  }
}
