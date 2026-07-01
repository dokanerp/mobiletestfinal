# Mobile Dashboard Platform (EPIC M003)

The Mobile Dashboard is a **Widget-Based Platform**. The dashboard
screen is intentionally thin — composition is driven by the
**Widget Registry**, **Widget Manifests** and the **LayoutEngine**.

## Architecture

```
src/features/dashboard/
  screens/DashboardScreen.tsx          # Thin shell — renders resolved widgets
  registry/
    WidgetRegistry.ts                   # Singleton registry + validation
    index.ts                            # Side-effect bootstrap
    manifests/<id>.manifest.ts          # One per widget — self-registers
  layout/
    defaultLayouts.ts                   # Role → ordered widget entries
    LayoutEngine.ts                     # Resolves (role, context) → widgets
  services/
    dashboard.service.ts                # Read-only data façade (JourneyModel, summary)
    dashboardWidget.service.ts          # Registry + layout orchestration
  hooks/useDashboardWidgets.ts          # Session → resolved widget list
  widgets/
    WelcomeWidget.tsx
    AssignmentSummaryWidget.tsx
    PerformanceJourneyWidget.tsx        # Reuses Generic Journey Engine
    QuickActionsWidget.tsx
    SystemStatusWidget.tsx
  components/
    WidgetCard.tsx
    WidgetErrorBoundary.tsx             # Per-widget crash isolation
    JourneyRenderer.tsx                 # GENERIC JOURNEY ENGINE
  types/widget.ts                       # Manifest / Context / Layout contracts
  types/journey.ts                      # JourneyModel contract
```

## Rules

- Dashboard is **presentation only** — no Sales, Collection, Visit,
  Target, Strike Rate, Productivity, Incentive or KPI calculations live
  on mobile.
- Widgets MUST be registered through a manifest file; the screen never
  imports widgets directly.
- Widgets MUST consume the Current User Context through `useSession()`
  and the `HydratedAssignment` contract — never re-query backend.
- Permission gating uses `permissions` from `WidgetContext`; owner/admin
  bypass `requiredPermission`.
- All progress / journey visualizations MUST reuse the Generic Journey
  Engine (`JourneyRenderer` + `JourneyModel`) — creating per-domain
  progress widgets is prohibited.
- Each widget is wrapped in `WidgetErrorBoundary`; one widget's failure
  never breaks the dashboard.

## Adding a Widget

1. Create `widgets/MyWidget.tsx`.
2. Create `registry/manifests/my-widget.manifest.ts` calling
   `registerWidget({...})`.
3. Import the manifest in `registry/index.ts`.
4. Optionally pin into a role layout in `layout/defaultLayouts.ts`.

No `DashboardScreen` changes are required.

## Roles

`owner`, `admin`, `sales_head`, `regional_manager`, `area_manager`,
`sr`. Web `super_admin` maps to mobile `admin`.

## Refresh

Pull-to-refresh invalidates the `["dashboard"]` query key. Each widget
owns its own query lifecycle.
