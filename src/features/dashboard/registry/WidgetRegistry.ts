/**
 * DashboardWidgetRegistry — singleton registry of WidgetManifests.
 *
 * Widgets MUST self-register through a manifest file. The Dashboard
 * screen never imports widgets directly; it consumes the registry via
 * the LayoutEngine.
 */
import type { WidgetManifest } from "../types/widget";

/** Required identity fields a manifest MUST supply. */
type ManifestInput =
  Pick<
    WidgetManifest,
    "id" | "title" | "category" | "component" | "supportedRoles"
  > &
    Partial<WidgetManifest>;

const DEFAULTS = {
  version: "1.0.0",
  displayOrder: 100,
  defaultVisibility: true,
  enabledByDefault: true,
  refreshStrategy: "on-mount" as const,
  cacheStrategy: "memory" as const,
};

class WidgetRegistry {
  private widgets = new Map<string, WidgetManifest>();

  register(input: ManifestInput): void {
    const manifest: WidgetManifest = { ...DEFAULTS, ...input } as WidgetManifest;
    this.validate(manifest);
    this.widgets.set(manifest.id, manifest);
  }

  validate(m: WidgetManifest): void {
    if (!m.id) throw new Error("WidgetManifest.id is required");
    if (!m.title) throw new Error(`WidgetManifest(${m.id}).title is required`);
    if (!m.component) throw new Error(`WidgetManifest(${m.id}).component is required`);
    if (!m.supportedRoles?.length) {
      throw new Error(`WidgetManifest(${m.id}).supportedRoles is required`);
    }
    if (!m.version) throw new Error(`WidgetManifest(${m.id}).version is required`);
    if (!m.refreshStrategy) {
      throw new Error(`WidgetManifest(${m.id}).refreshStrategy is required`);
    }
    if (!m.cacheStrategy) {
      throw new Error(`WidgetManifest(${m.id}).cacheStrategy is required`);
    }
  }

  get(id: string): WidgetManifest | undefined {
    return this.widgets.get(id);
  }

  all(): WidgetManifest[] {
    return Array.from(this.widgets.values());
  }

  clear(): void {
    this.widgets.clear();
  }
}

export const DashboardWidgetRegistry = new WidgetRegistry();

export function registerWidget(manifest: ManifestInput): void {
  DashboardWidgetRegistry.register(manifest);
}
