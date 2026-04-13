import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ICashSessionRepository } from '../application/open-session.usecase';
import { CashSession } from '../domain/cash-session.entity';
import { v7 as uuidv7 } from 'uuid';

@Injectable()
export class PrismaCashSessionRepository implements ICashSessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findOpenSessionByTerminal(terminalId: string): Promise<CashSession | null> {
    const raw = await this.prisma.cashSession.findFirst({
      where: { terminal_id: terminalId, status: 'OPEN' }
    });

    if (!raw) return null;

    const session = CashSession.open(raw.operator_id, raw.terminal_id, raw.initial_balance, raw.id);
    (session as any)._createdAt = raw.created_at;
    return session;
  }

  async save(session: CashSession): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const payloadString = JSON.stringify({
        id: session.id,
        ...session.props
      });

      await tx.cashSession.create({
        data: {
          id: session.id,
          operator_id: session.props.operatorId,
          terminal_id: session.props.terminalId,
          opened_at: session.props.openedAt,
          initial_balance: session.props.initialBalance,
          status: session.props.status,
          created_at: session.createdAt,
          updated_at: session.updatedAt,
          sync_status: session.syncStatus,
          version: session.version,
        }
      });

      await tx.outboxEvent.create({
        data: {
          id: uuidv7(),
          entity_type: 'CashSession',
          entity_id: session.id,
          operation: 'CREATE',
          payload: payloadString,
          status: 'PENDING',
        }
      });
    });
  }
}
