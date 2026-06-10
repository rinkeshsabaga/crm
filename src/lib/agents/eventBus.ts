// src/lib/agents/eventBus.ts
// Lightweight typed async EventEmitter for agent orchestration
// SWAP: Replace with BullMQ + Redis for distributed queues in production

type Handler<T> = (payload: T) => Promise<void>;

class AgentEventBus {
  private handlers: Map<string, Handler<unknown>[]> = new Map();

  on<T>(event: string, handler: Handler<T>): void {
    const existing = this.handlers.get(event) ?? [];
    existing.push(handler as Handler<unknown>);
    this.handlers.set(event, existing);
  }

  // Non-blocking fire-and-forget
  emit<T>(event: string, payload: T): void {
    const handlers = this.handlers.get(event) ?? [];
    for (const handler of handlers) {
      // Run async handlers without awaiting — true background execution
      Promise.resolve()
        .then(() => handler(payload as unknown))
        .catch((err) => console.error(`[AgentEventBus] Error in ${event} handler:`, err));
    }
  }

  off(event: string): void {
    this.handlers.delete(event);
  }
}

// Singleton event bus instance
export const agentEventBus = new AgentEventBus();

// Event payload types
export interface LeadCreatedPayload {
  leadId: string;
  tenantId: string;
  email: string;
  company: string;
}

export interface ScoreRequestedPayload {
  leadId: string;
  tenantId: string;
}
