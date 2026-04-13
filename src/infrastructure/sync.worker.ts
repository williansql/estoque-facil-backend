import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from './prisma.service';

@Injectable()
export class SyncWorker {
  private readonly logger = new Logger(SyncWorker.name);
  private isProcessing = false;

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleCron() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      // 1. Buscar top 50 eventos pendentes
      const pendingEvents = await this.prisma.outboxEvent.findMany({
        where: { status: 'PENDING' },
        take: 50,
        orderBy: { created_at: 'asc' },
      });

      if (pendingEvents.length === 0) {
        this.isProcessing = false;
        return;
      }

      this.logger.log(`Found ${pendingEvents.length} pending events to sync. Pushing to cloud...`);

      // 2. Iterar e mandar pro Cloud Mock
      for (const event of pendingEvents) {
        try {
          // Aqui fariamos HTTP POST pro Cloud (Cloud responde garantindo Cloud Concurrency)
          const isSuccess = await this.mockCloudPush(event);

          if (isSuccess) {
            // Atualizar status para SYNCED
            await this.prisma.$transaction(async (tx) => {
              await tx.outboxEvent.update({
                where: { id: event.id },
                data: { status: 'SYNCED' },
              });

              // Idealmente a Cloud devolve os dados reconciliados e atualizamos o nosso
              // model original (entidade) com sync_status = 'SYNCED'.
              // Ex simplificado:
              if (event.entity_type === 'Order') {
                 await tx.order.update({
                    where: { id: event.entity_id },
                    data: { sync_status: 'SYNCED' }
                 });
              } else if (event.entity_type === 'CashSession') {
                 await tx.cashSession.update({
                    where: { id: event.entity_id },
                    data: { sync_status: 'SYNCED' }
                 });
              }
            });
          }
        } catch (error: any) {
          this.logger.error(`Failed to sync event ${event.id}`, error);
          await this.prisma.outboxEvent.update({
             where: { id: event.id },
             data: { status: 'ERROR', error: error.message },
          });
        }
      }

    } finally {
      this.isProcessing = false;
    }
  }

  private async mockCloudPush(event: any): Promise<boolean> {
    // Simulando tempo de rede e sucesso de 95%
    return new Promise((resolve, reject) => {
      setTimeout(() => {
         const success = Math.random() > 0.05;
         if (success) {
           resolve(true);
         } else {
           reject(new Error("Network timeout or Cloud Server Error"));
         }
      }, 50);
    });
  }
}
