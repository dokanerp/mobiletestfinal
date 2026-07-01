# Mobile Widget Registry

The Mobile Dashboard renders through a Widget Registry. The registry is
the **single source of truth** for which widgets exist on the platform.

## WidgetManifest

```ts
interface WidgetManifest {
  id: string;                          // unique, kebab-case
  title: string;
  subtitle?: string;
  category: WidgetCategory;            // summary | journey | activity | ...
  component: ComponentType<{ context: WidgetContext }>;
  supportedRoles: MobileDashboardRole[];
  requiredPermission?: string;         // owner/admin bypass
  enabledByDefault: boolean;
  refreshIntervalMs?: number;
  config?: Record<string, unknown>;    // Manifest-driven widget config
  visualization?: WidgetVisualization; // Journey widgets only
}
```

## Lifecycle

`Register → Validate → Resolve (role + permission) → Render → Refresh`.

Registration is side-effect on `import "../registry"`. Resolution runs
inside `useDashboardWidgets()`. Rendering is per-widget with
`WidgetErrorBoundary` isolation.

## Generic Journey Engine

`PerformanceJourneyWidget` is the only progress widget on the platform.
It hydrates a `JourneyModel` via `DashboardService.getJourney(type)`
and renders it through `JourneyRenderer`. Journey type, title, unit and
visualization are supplied by manifest `config` — never hardcoded.

Multiple journey instances (Sales / Collection / Visits / Route / SKU
Coverage / Strike Rate / Attendance / Incentive / KPI / AI Prediction)
MUST be added as additional manifest registrations that **reuse** the
same widget component. Creating new progress widgets per business
domain is **prohibited**.

## Extension Points

`JourneyModel.ai` and `JourneyModel.gamification` are reserved
extension points. The Journey Engine renders them when present; no AI
or gamification logic lives in the widget.
