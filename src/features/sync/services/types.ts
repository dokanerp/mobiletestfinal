export type SyncOperationKind = "create" | "update" | "delete";
export type SyncStatus = "pending" | "processing" | "synced" | "failed";

export interface SyncRequest<TPayload = unknown> {
  entityType: string;
  entityId?: string | null;
  operation: SyncOperationKind;
  payload: TPayload;
  priority?: number;
  idempotencyKey?: string;
}

export interface SyncOperation {
  id: string;
  entity_type: string;
  entity_id: string | null;
  operation: SyncOperationKind;
  status: SyncStatus;
  created_at: string;
}
