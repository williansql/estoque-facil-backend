import { v7 as uuidv7 } from 'uuid';

export type SyncStatus = 'PENDING' | 'SYNCED' | 'ERROR';

export abstract class Entity<T> {
  protected readonly _id: string;
  public props: T;
  
  // Sync Engine standard props
  private _createdAt: Date;
  private _updatedAt: Date;
  private _deletedAt: Date | null;
  private _syncStatus: SyncStatus;
  private _version: number;

  constructor(
    props: T, 
    id?: string, 
    createdAt?: Date, 
    updatedAt?: Date, 
    deletedAt?: Date | null,
    syncStatus?: SyncStatus,
    version?: number
  ) {
    this._id = id ? id : uuidv7();
    this.props = props;
    
    // In DDD, the domain should not rely on the database for created/updated dates unconditionally,
    // but we can default to now() for new entities.
    this._createdAt = createdAt || new Date();
    this._updatedAt = updatedAt || new Date();
    this._deletedAt = deletedAt || null;
    this._syncStatus = syncStatus || 'PENDING';
    this._version = version || 1;
  }

  get id(): string {
    return this._id;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get deletedAt(): Date | null {
    return this._deletedAt;
  }

  get syncStatus(): SyncStatus {
    return this._syncStatus;
  }

  get version(): number {
    return this._version;
  }

  public markAsUpdated(): void {
    this._updatedAt = new Date();
    this._syncStatus = 'PENDING'; // Always set to PENDING when mutated
    this._version += 1;
  }

  public markAsDeleted(): void {
    this._deletedAt = new Date();
    this.markAsUpdated();
  }

  public markAsSynced(): void {
    this._syncStatus = 'SYNCED';
  }

  // To check equality comparing another entity
  public equals(object?: Entity<T>): boolean {
    if (object == null || object == undefined) {
      return false;
    }

    if (this === object) {
      return true;
    }

    if (!isEntity(object)) {
      return false;
    }

    return this.id === object.id;
  }
}

const isEntity = (v: any): v is Entity<any> => {
  return v instanceof Entity;
};
