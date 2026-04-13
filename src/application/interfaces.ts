export interface IUnitOfWork {
    startTransaction<T>(work: () => Promise<T>): Promise<T>;
}

// Em DDD clássico poderíamos ter essa abstração, mas no NestJS focaremos no Outbox via repositórios
