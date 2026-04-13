import { Entity } from './base.entity';

export interface CashSessionProps {
  operatorId: string;
  terminalId: string;
  openedAt: Date;
  closedAt?: Date | null;
  initialBalance: number;
  finalBalance?: number | null;
  status: 'OPEN' | 'CLOSED';
}

export class CashSession extends Entity<CashSessionProps> {
  private constructor(props: CashSessionProps, id?: string) {
    super(props, id);
  }

  public static open(operatorId: string, terminalId: string, initialBalance: number, id?: string): CashSession {
    if (initialBalance < 0) {
      throw new Error("Initial balance cannot be negative.");
    }

    return new CashSession({
      operatorId,
      terminalId,
      initialBalance,
      openedAt: new Date(),
      status: 'OPEN',
      closedAt: null,
      finalBalance: null
    }, id);
  }

  public close(finalBalance: number): void {
    if (this.props.status === 'CLOSED') {
      throw new Error("Session is already closed.");
    }
    
    if (finalBalance < 0) {
       throw new Error("Final balance cannot be negative.");
    }

    this.props.status = 'CLOSED';
    this.props.closedAt = new Date();
    this.props.finalBalance = finalBalance;
    this.markAsUpdated();
  }
}
