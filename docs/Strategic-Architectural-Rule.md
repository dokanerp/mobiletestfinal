# STRATEGIC ARCHITECTURAL RULE (MANDATORY)

The **Performance Journey Widget** must be implemented as a **Generic Journey Engine**, not as a Sales Target widget.

It is a reusable platform component responsible only for rendering progress, milestones and achievement journeys.

The widget must never know whether it is displaying:

* Sales
* Collection
* Visits
* Route Completion
* SKU Coverage
* Strike Rate
* Attendance
* Incentive
* KPI Score
* AI Prediction

Business meaning is supplied entirely by the platform.

---

# GENERIC JOURNEY CONTRACT

Create a reusable domain contract named:

**JourneyModel**

The model should support:

* Journey ID
* Journey Type
* Title
* Subtitle
* Unit
* Target Value
* Current Value
* Remaining Value
* Progress Percentage
* Milestones
* Trend
* Status
* Theme
* Visualization Type
* Last Updated
* Metadata

This contract becomes part of the Mobile Platform SDK.

---

# JOURNEY TYPES

The Generic Journey Engine must support multiple journey types without modification.

Prepare support for:

* Sales Journey
* Collection Journey
* Visit Journey
* Productive Visit Journey
* Route Journey
* Attendance Journey
* Retail Coverage Journey
* SKU Coverage Journey
* Strike Rate Journey
* KPI Journey
* Incentive Journey
* Campaign Journey
* AI Prediction Journey

Future journey types should be added through configuration, not by changing the widget implementation.

---

# JOURNEY RENDERER

The widget becomes a Journey Renderer.

Responsibilities:

* Render progress
* Render milestones
* Render timeline
* Render trend
* Render status
* Render achievements

The renderer must never perform calculations.

---

# JOURNEY DATA PROVIDER

Journey data must be supplied only by:

* DashboardService
* Analytics Read Models
* Future AI Services

The widget must never query business services directly.

---

# VISUALIZATION ENGINE

Support configurable visualization modes.

Examples:

* Circular
* Linear
* Timeline
* Gauge
* Achievement Ladder
* Milestone Path

Visualization is selected through the Widget Manifest.

No widget code changes should be required.

---

# FUTURE PLATFORM EXTENSIBILITY

The Generic Journey Engine must be reusable by:

* Mobile Dashboard
* Sales Dashboard
* Collection Dashboard
* Visit Dashboard
* Route Dashboard
* Supervisor Dashboard
* Area Manager Dashboard
* Owner Dashboard
* AI Insights Platform
* Gamification Platform

No duplicated progress widgets should exist across the Mobile Platform.

---

# AI READY

Future AI modules may inject:

* Prediction
* Risk Score
* Confidence
* Recommendation
* Coaching Message
* Suggested Daily Goal

The Journey Engine renders them through extension points only.

No AI logic is implemented in this EPIC.

---

# GAMIFICATION READY

Future Gamification modules may inject:

* Badges
* Levels
* Rewards
* Streaks
* Challenges
* Leaderboard Position

The Journey Engine renders these as optional overlays.

No gamification logic is implemented.

---

# PLATFORM RULE

There must be only **one** Journey Engine implementation inside the Mobile Platform.

All future progress, KPI and achievement visualizations must reuse this engine.

Creating additional progress widgets for individual modules is prohibited.

---

# DOCUMENTATION

Persist this architectural rule permanently inside:

* mobile/architect.md
* mobile/AGENT.md
* mobile/docs/Dashboard.md
* mobile/docs/WidgetRegistry.md

This becomes part of the permanent Mobile Architecture.

All future AI Agents must reuse the Generic Journey Engine instead of creating new progress components.

---

# ACCEPTANCE CRITERIA

The implementation is complete only if:

* PerformanceJourneyWidget is implemented as a Generic Journey Engine.
* JourneyModel exists.
* Multiple Journey Types are supported.
* Widget Registry manages the Journey Engine.
* Widget Manifest controls visualization.
* DashboardService supplies all journey data.
* No business calculations exist inside the widget.
* AI extension points exist.
* Gamification extension points exist.
* Architecture documentation is updated.
* Future Mobile EPICs are required to reuse this component.
