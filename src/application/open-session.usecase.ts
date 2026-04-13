import { CashSession } from '../domain/cash-session.entity';

export interface ICashSessionRepository {
  findOpenSessionByTerminal(terminalId: string): Promise<CashSession | null>;
  save(session: CashSession): Promise<void>;
}

export interface OpenSessionRequest {
  operatorId: string;
  terminalId: string;
  initialBalance: number;
}

export class OpenSessionUseCase {
  constructor(private readonly sessionRepository: ICashSessionRepository) {}

  public async execute(request: OpenSessionRequest): Promise<CashSession> {
    // 1. Validar se terminal já tem caixa aberto
    const openSession = await this.sessionRepository.findOpenSessionByTerminal(request.terminalId);
    
    if (openSession) {
      throw new Error(`Terminal ${request.terminalId} already has an open session.`);
    }

    // 2. Criar entidade CashSession
    const session = CashSession.open(request.operatorId, request.terminalId, request.initialBalance);

    // 3. Persistir
    await this.sessionRepository.save(session);

    return session;
  }
}
