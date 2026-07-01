# FMDS Mobile — Dashboard Layout Registry

This is the implementation reference for `mobile/docs/Dashboard-Layout.md`.
Everything here is enforced — see `mobile/architect.md` and `mobile/AGENT.md`.

## Layout Resolution Flow

```
DashboardScreen
   └─ useDashboardWidgets()
        ├─ build WidgetContext         (userId, role, perms, assignment ids)
        ├─ build LayoutResolutionContext
        │    (role, org, dealer, tenant, featureFlags,
        │     platform, deviceType, orientation, screen w/h)
        └─ DashboardWidgetService.resolve(role, ctx, resolutionCtx)
              └─ LayoutEngine.resolveWidgets(role, ctx, resolutionCtx)
                    ├─ DashboardLayoutResolutionEngine.resolve(resolutionCtx)
                    │     → iterates registered LayoutStrategies by priority
                    │     → returns first matching DashboardLayoutModel
                    └─ filter by:
                          • manifest registered
                          • enabledByDefault & defaultVisibility
                          • role in supportedRoles
                          • requiredPermission (owner/admin bypass)
                          • featureFlag in resolutionCtx.featureFlags
                          • layout entry not hidden
                    └─ sort by layout.order
```

## DashboardLayoutModel

| Field          | Notes                                                    |
| -------------- | -------------------------------------------------------- |
| `id`           | Stable layout identifier                                 |
| `name`         | Human-readable                                           |
| `version`      | Semver, owned by the strategy                            |
| `widgets`      | `WidgetLayoutEntry[]` — order + hidden                   |
| `widgetConfig` | Optional per-widget config overrides                     |
| `grid`         | columns, gap, optional breakpoints                       |
| `featureFlags` | Flags required for this layout                           |
| `roleMapping`  | Roles this layout serves                                 |
| `metadata`     | Free-form, e.g. brand, dealer, experiment ids            |

## Resolution Strategies (defaults)

| Strategy   | Priority | Matches                                       |
| ---------- | -------- | --------------------------------------------- |
| Tablet     | 80       | `deviceType === "tablet"`                     |
| Compact    | 70       | `screenWidth < 360`                           |
| Executive  | 60       | role is owner/admin                           |
| Manager    | 50       | role is sales_head/regional_manager/area_mgr  |
| SR         | 40       | role is sr                                    |
| Fallback   | 0        | always                                        |

Additional strategies (Enterprise Custom, Dealer, Tenant, A/B
Experiment, AI-recommended, Personalized) plug in through the same
`LayoutStrategy` contract. **DashboardScreen never changes.**

## Context Inputs

`LayoutResolutionContext` carries every signal the engine may use:
role, organizationId, dealerId, tenantId, featureFlags, platform
(ios/android/web), deviceType (phone/tablet/desktop), orientation,
screenWidth, screenHeight.

## Future Extension Points (architecture only)

- Personalized Dashboards — strategy backed by user preferences.
- AI-recommended Layouts — strategy resolved by AI Service.
- Organization Branding — `metadata.branding` populated by tenant config.
- Customer-specific / Dealer-specific Layouts — strategy keyed on
  `dealerId` / `tenantId`.
- Seasonal Campaign Layouts — strategy gated by `featureFlags`.
- Experiment / A-B Layouts — strategy gated by experiment flags.

None of these are implemented yet; the engine is ready to host them.

## Widget Manifest Contract (M003.1)

Every widget MUST provide:

- `id`, `title`, `category`, `component`, `supportedRoles`
- `version`, `displayOrder`, `defaultVisibility`, `enabledByDefault`
- `refreshStrategy` (`on-mount` | `interval` | `manual` | `on-focus` | `realtime`)
- `cacheStrategy` (`none` | `memory` | `persistent` | `swr`)
- optional `refreshIntervalMs`, `requiredPermission`, `featureFlag`,
  `visualization`, `config`

The Registry backfills sensible defaults but validates required fields.

## Platform Rule

There is exactly **one** Dashboard Layout Resolution Engine and exactly
**one** Generic Journey Engine on the Mobile Platform. Creating
role-specific dashboard screens, hardcoded layouts, or bespoke progress
widgets is prohibited.
