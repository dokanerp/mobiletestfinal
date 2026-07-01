import type { SyncRequest, SyncOperation } from "./types";
import { logger } from "@/services/logger";

/**
 * SyncService foundation. Mirrors the web SyncService contract.
 * Queue + engine are not implemented in this EPIC — submit() throws
 * deliberately so business modules cannot bypass the missing
 * implementation. Real engine lands in a future EPIC.
 */
class SyncService {
  private initialized = false;

  bootstrap(_ctx: { organizationId: string | null; userId: string | null }): void {
    this.initialized = true;
    logger.info("SyncService bootstrapped (foundation)");
  }

  isReady(): boolean {
    return this.initialized;
  }

  async submit<TPayload>(_req: SyncRequest<TPayload>): Promise<SyncOperation> {
    throw new Error("SyncService.submit not implemented in foundation EPIC");
  }
}

export const syncService = new SyncService();
