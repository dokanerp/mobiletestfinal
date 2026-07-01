# STRATEGIC ARCHITECTURAL RULE — DASHBOARD LAYOUT RESOLUTION (MANDATORY)

The **Dashboard Layout Registry** must evolve into a generic **Dashboard Layout Resolution Engine**.

Dashboard layouts must never be hardcoded.

Layout selection must be resolved dynamically through configuration.

DashboardScreen must never know which layout should be rendered.

It only requests the resolved layout from the Layout Resolution Engine.

---

# LAYOUT RESOLUTION

The Layout Resolution Engine should determine the dashboard layout using multiple contextual inputs.

Support resolution based on:

* User Role
* Organization
* Dealer
* Feature Flags
* Device Type
* Screen Size
* Orientation
* Platform (Android / iOS)
* Future Tenant Configuration

The engine must be fully configuration-driven.

---

# LAYOUT MODEL

Create a reusable **DashboardLayoutModel**.

The model should include:

* Layout ID
* Layout Name
* Layout Version
* Widget Order
* Widget Visibility
* Widget Configuration
* Grid Definition
* Breakpoints
* Feature Flags
* Role Mapping
* Metadata

This model becomes part of the Mobile Platform SDK.

---

# LAYOUT STRATEGY

Support multiple layout strategies.

Examples:

* Standard SR Layout
* Supervisor Layout
* Manager Layout
* Executive Layout
* Tablet Layout
* Compact Layout
* Enterprise Custom Layout

Future layouts must be introduced through configuration only.

DashboardScreen must remain unchanged.

---

# RESPONSIBILITY

DashboardLayoutResolutionEngine is responsible only for:

* Selecting the correct layout
* Resolving widget order
* Resolving widget visibility
* Resolving layout configuration

It must never:

* Load business data
* Resolve permissions
* Query dashboard services
* Calculate KPIs

Business data continues to come from DashboardService.

---

# FUTURE EXTENSIBILITY

Prepare extension points for:

* Personalized Dashboards
* AI-recommended Layouts
* User Preferences
* Organization Branding
* Customer-specific Layouts
* Seasonal Campaign Layouts
* Experiment / A-B Layouts

Do not implement these features.

Only prepare the architecture.

---

# PLATFORM RULE

There must be only one Dashboard Layout Resolution Engine inside the Mobile Platform.

Every future dashboard must reuse this engine.

Creating role-specific dashboard screens or hardcoded layouts is prohibited.

---

# DOCUMENTATION

Persist this architecture permanently inside:

* `mobile/architect.md`
* `mobile/AGENT.md`
* `mobile/docs/DashboardLayoutRegistry.md`

Document:

* Layout Resolution Flow
* DashboardLayoutModel
* Resolution Strategy
* Context Resolution
* Future Extension Points

This becomes a permanent Mobile Platform Architecture rule.

All future AI agents must resolve dashboard layouts through the Dashboard Layout Resolution Engine.

---

# ACCEPTANCE CRITERIA

The implementation is complete only if:

* Dashboard Layout Resolution Engine exists.
* DashboardLayoutModel is implemented.
* Layout selection is configuration-driven.
* DashboardScreen contains no layout selection logic.
* Multiple layout strategies are supported.
* Future extension points are documented.
* Architecture documentation is updated.
* Future Mobile EPICs are required to reuse the Layout Resolution Engine.
