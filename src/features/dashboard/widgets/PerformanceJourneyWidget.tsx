import { useQuery } from "@tanstack/react-query";
import { WidgetCard } from "../components/WidgetCard";
import { WidgetState } from "../components/WidgetState";
import { JourneyRenderer } from "../components/JourneyRenderer";
import { DashboardService } from "../services/dashboard.service";
import type { JourneyModel, JourneyType } from "../types/journey";
import type { WidgetContext, WidgetVisualization } from "../types/widget";

/**
 * Performance Journey Widget — thin shell that hydrates a
 * `JourneyModel` from `DashboardService` and renders it through the
 * Generic Journey Engine. The widget is journey-type agnostic; the
 * journey type and visualization come from the Widget Manifest.
 *
 * No business calculations live in this widget.
 */
interface ManifestConfig {
  journeyType: JourneyType;
  title?: string;
  subtitle?: string;
  unit?: string;
  visualization?: WidgetVisualization;
}

interface Props {
  context: WidgetContext;
  config?: Record<string, unknown>;
}

export function PerformanceJourneyWidget({ context, config }: Props) {
  const cfg = (config ?? {}) as ManifestConfig;
  const journeyType: JourneyType = cfg.journeyType ?? "kpi";

  const q = useQuery<JourneyModel>({
    queryKey: ["dashboard", "journey", journeyType, context.userId],
    queryFn: () =>
      DashboardService.getJourney(journeyType, context, {
        title: cfg.title,
        subtitle: cfg.subtitle,
        unit: cfg.unit,
      }),
  });

  const status = q.isLoading
    ? "loading"
    : q.error || !q.data
      ? "error"
      : "success";

  return (
    <WidgetCard title={cfg.title ?? "Performance Journey"} subtitle={cfg.subtitle}>
      <WidgetState
        status={status}
        message={q.error ? "Journey data unavailable." : undefined}
        onRetry={() => q.refetch()}
      >
        {q.data ? (
          <JourneyRenderer
            model={{
              ...q.data,
              visualization: cfg.visualization ?? q.data.visualization,
            }}
          />
        ) : null}
      </WidgetState>
    </WidgetCard>
  );
}
