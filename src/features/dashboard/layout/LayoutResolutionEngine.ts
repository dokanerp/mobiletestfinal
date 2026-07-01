/**
 * Dashboard Layout Resolution Engine.
 *
 * See `mobile/docs/Dashboard-Layout.md`. The engine evaluates registered
 * LayoutStrategies in priority order and returns the first
 * `DashboardLayoutModel` whose strategy matches the resolution context.
 *
 * The engine MUST NOT:
 *   - load business data
 *   - resolve permissions
 *   - query dashboard services
 *   - calculate KPIs
 */
import type {
  DashboardLayoutModel,
  LayoutResolutionContext,
  LayoutStrategy,
} from "../types/layout";

class LayoutResolutionEngineImpl {
  private strategies: LayoutStrategy[] = [];

  register(strategy: LayoutStrategy): void {
    this.strategies.push(strategy);
    this.strategies.sort((a, b) => b.priority - a.priority);
  }

  clear(): void {
    this.strategies = [];
  }

  list(): LayoutStrategy[] {
    return [...this.strategies];
  }

  resolve(ctx: LayoutResolutionContext): DashboardLayoutModel {
    for (const s of this.strategies) {
      if (s.matches(ctx)) return s.build(ctx);
    }
    // Last-resort empty layout — keeps DashboardScreen renderable.
    return {
      id: "empty",
      name: "Empty Layout",
      version: "1.0.0",
      widgets: [],
      grid: { columns: 1, gap: 12 },
      roleMapping: [ctx.role],
    };
  }
}

export const DashboardLayoutResolutionEngine = new LayoutResolutionEngineImpl();
