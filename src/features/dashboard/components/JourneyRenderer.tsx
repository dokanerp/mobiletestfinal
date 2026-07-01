import { View, Text, StyleSheet } from "react-native";
import type { JourneyModel, JourneyStatus, JourneyMilestone } from "../types/journey";
import type { WidgetVisualization } from "../types/widget";

/**
 * Generic Journey Renderer — the single, reusable Journey Engine for
 * the Mobile Platform (see `mobile/docs/Strategic-Architectural-Rule.md`).
 *
 * Presentation-only. Renders progress, milestones, trend, status, and
 * AI / Gamification overlays supplied via `JourneyModel`. MUST NOT
 * perform any business calculation and MUST NOT know which business
 * domain the journey represents.
 *
 * Visualization modes (selected via Widget Manifest, not by widget
 * code): linear, circular, timeline, gauge, ladder, milestone.
 */
interface Props {
  model: JourneyModel;
}

const STATUS_COLORS: Record<JourneyStatus, string> = {
  on_track: "#2563EB",
  ahead: "#16A34A",
  behind: "#D97706",
  at_risk: "#DC2626",
  complete: "#0F766E",
};

const STATUS_LABELS: Record<JourneyStatus, string> = {
  on_track: "On track",
  ahead: "Ahead",
  behind: "Behind",
  at_risk: "At risk",
  complete: "Complete",
};

export function JourneyRenderer({ model }: Props) {
  const accent = model.theme?.accent ?? STATUS_COLORS[model.status];
  const pct = Math.max(0, Math.min(100, model.progressPct));
  const hasTarget = model.targetValue > 0;
  const trendArrow = model.trend === "up" ? "▲" : model.trend === "down" ? "▼" : "▬";

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <View style={[styles.statusPill, { backgroundColor: accent }]}>
          <Text style={styles.statusText}>{STATUS_LABELS[model.status]}</Text>
        </View>
        <Text style={[styles.trend, { color: accent }]}>
          {trendArrow} {pct.toFixed(0)}%
        </Text>
      </View>

      {hasTarget ? (
        <>
          <Visualization variant={model.visualization} pct={pct} color={accent} milestones={model.milestones} />
          <View style={styles.valueRow}>
            <ValueBlock label="Current" value={`${formatNumber(model.currentValue)} ${model.unit}`} />
            <ValueBlock label="Target" value={`${formatNumber(model.targetValue)} ${model.unit}`} />
            <ValueBlock label="Remaining" value={`${formatNumber(model.remainingValue)} ${model.unit}`} />
          </View>
        </>
      ) : (
        <Text style={styles.empty}>Awaiting data from platform read model.</Text>
      )}

      {model.milestones.length > 0 && model.visualization !== "timeline" && model.visualization !== "ladder" && model.visualization !== "milestone" ? (
        <View style={styles.milestones}>
          {model.milestones.map((m) => (
            <View key={m.id} style={styles.milestone}>
              <View
                style={[styles.milestoneDot, { backgroundColor: m.isAchieved ? accent : "#CBD5E1" }]}
              />
              <Text style={styles.milestoneLabel} numberOfLines={1}>
                {m.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {model.ai?.coachingMessage ? (
        <View style={[styles.extension, { borderColor: "#C7D2FE", backgroundColor: "#EEF2FF" }]}>
          <Text style={styles.extensionLabel}>AI · Coaching</Text>
          <Text style={styles.extensionText}>{model.ai.coachingMessage}</Text>
        </View>
      ) : null}

      {model.gamification?.badges?.length ? (
        <View style={[styles.extension, { borderColor: "#FDE68A", backgroundColor: "#FFFBEB" }]}>
          <Text style={styles.extensionLabel}>Achievements</Text>
          <Text style={styles.extensionText}>{model.gamification.badges.join(" · ")}</Text>
        </View>
      ) : null}
    </View>
  );
}

/* ─────────── Visualization dispatcher ─────────── */

function Visualization({
  variant,
  pct,
  color,
  milestones,
}: {
  variant: WidgetVisualization;
  pct: number;
  color: string;
  milestones: JourneyMilestone[];
}) {
  switch (variant) {
    case "circular":
      return <CircularViz pct={pct} color={color} />;
    case "gauge":
      return <GaugeViz pct={pct} color={color} />;
    case "timeline":
      return <TimelineViz milestones={milestones} color={color} />;
    case "milestone":
      return <MilestonePathViz milestones={milestones} color={color} />;
    case "ladder":
      return <LadderViz milestones={milestones} color={color} />;
    case "linear":
    default:
      return <LinearViz pct={pct} color={color} />;
  }
}

function LinearViz({ pct, color }: { pct: number; color: string }) {
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

function CircularViz({ pct, color }: { pct: number; color: string }) {
  // Lightweight pseudo-circular: ring border + central percent.
  return (
    <View style={styles.circleWrap}>
      <View style={[styles.circle, { borderColor: color }]}>
        <Text style={[styles.circleText, { color }]}>{pct.toFixed(0)}%</Text>
      </View>
    </View>
  );
}

function GaugeViz({ pct, color }: { pct: number; color: string }) {
  return (
    <View style={styles.gaugeWrap}>
      <View style={[styles.gaugeBar, { width: `${pct}%`, backgroundColor: color }]} />
      <Text style={styles.gaugeText}>{pct.toFixed(0)}%</Text>
    </View>
  );
}

function TimelineViz({ milestones, color }: { milestones: JourneyMilestone[]; color: string }) {
  if (!milestones.length) return <LinearViz pct={0} color={color} />;
  return (
    <View style={styles.timeline}>
      {milestones.map((m, i) => (
        <View key={m.id} style={styles.timelineItem}>
          <View
            style={[styles.timelineDot, { backgroundColor: m.isAchieved ? color : "#CBD5E1" }]}
          />
          {i < milestones.length - 1 ? (
            <View
              style={[
                styles.timelineLine,
                { backgroundColor: m.isAchieved ? color : "#E2E8F0" },
              ]}
            />
          ) : null}
          <Text style={styles.timelineLabel} numberOfLines={1}>
            {m.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

function MilestonePathViz({ milestones, color }: { milestones: JourneyMilestone[]; color: string }) {
  if (!milestones.length) return <LinearViz pct={0} color={color} />;
  return (
    <View style={styles.path}>
      {milestones.map((m, i) => (
        <View key={m.id} style={styles.pathNode}>
          <View style={[styles.pathDot, { backgroundColor: m.isAchieved ? color : "#CBD5E1" }]}>
            <Text style={styles.pathDotText}>{i + 1}</Text>
          </View>
          <Text style={styles.pathLabel} numberOfLines={1}>{m.label}</Text>
        </View>
      ))}
    </View>
  );
}

function LadderViz({ milestones, color }: { milestones: JourneyMilestone[]; color: string }) {
  if (!milestones.length) return <LinearViz pct={0} color={color} />;
  return (
    <View style={styles.ladder}>
      {[...milestones].reverse().map((m) => (
        <View
          key={m.id}
          style={[
            styles.ladderRung,
            { borderColor: m.isAchieved ? color : "#E2E8F0", backgroundColor: m.isAchieved ? `${color}1A` : "#F8FAFC" },
          ]}
        >
          <Text style={styles.ladderLabel} numberOfLines={1}>{m.label}</Text>
          <Text style={[styles.ladderValue, { color: m.isAchieved ? color : "#94A3B8" }]}>
            {m.isAchieved ? "✓" : "—"}
          </Text>
        </View>
      ))}
    </View>
  );
}

/* ─────────── Helpers & styles ─────────── */

function ValueBlock({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.valueBlock}>
      <Text style={styles.valueLabel}>{label}</Text>
      <Text style={styles.valueText}>{value}</Text>
    </View>
  );
}

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString();
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  trend: { fontSize: 13, fontWeight: "700" },
  barTrack: { height: 10, backgroundColor: "#E2E8F0", borderRadius: 999, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999 },
  gaugeWrap: { height: 18, backgroundColor: "#E2E8F0", borderRadius: 999, justifyContent: "center", overflow: "hidden" },
  gaugeBar: { position: "absolute", top: 0, bottom: 0, left: 0, borderRadius: 999 },
  gaugeText: { textAlign: "center", fontWeight: "700", fontSize: 11, color: "#0F172A" },
  circleWrap: { alignItems: "center", paddingVertical: 4 },
  circle: {
    width: 96, height: 96, borderRadius: 999, borderWidth: 6,
    alignItems: "center", justifyContent: "center",
  },
  circleText: { fontSize: 20, fontWeight: "800" },
  timeline: { gap: 6 },
  timelineItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  timelineDot: { width: 10, height: 10, borderRadius: 999 },
  timelineLine: { width: 2, height: 12, marginLeft: -6 },
  timelineLabel: { fontSize: 12, color: "#0F172A" },
  path: { flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "center" },
  pathNode: { alignItems: "center", gap: 4, minWidth: 56 },
  pathDot: {
    width: 28, height: 28, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
  },
  pathDotText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  pathLabel: { fontSize: 10, color: "#475569", textAlign: "center" },
  ladder: { gap: 6 },
  ladderRung: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, borderWidth: 1,
  },
  ladderLabel: { fontSize: 12, color: "#0F172A" },
  ladderValue: { fontSize: 14, fontWeight: "800" },
  valueRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  valueBlock: { flex: 1, gap: 2 },
  valueLabel: { fontSize: 11, color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
  valueText: { fontSize: 13, fontWeight: "700", color: "#0F172A" },
  empty: { fontSize: 12, color: "#64748B", fontStyle: "italic" },
  milestones: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  milestone: { flexDirection: "row", alignItems: "center", gap: 6 },
  milestoneDot: { width: 8, height: 8, borderRadius: 999 },
  milestoneLabel: { fontSize: 11, color: "#475569" },
  extension: { borderRadius: 10, borderWidth: 1, padding: 10, gap: 2 },
  extensionLabel: { fontSize: 10, fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: 0.5 },
  extensionText: { fontSize: 12, color: "#0F172A" },
});
