import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { M3Radius } from '../../constants/shapesM3';

import { ThemeColors, alpha, radius, spacing, type } from '../../constants/theme';
import { ProgressBar, type ProgressTone } from '../ui';
import type { BarFlow } from '../ui/FlowChevrons';

/** A state badge in a tint: the same box as the torrent page's StateBadge. */
export function ProgressBadge({ label, tint }: { label: string; tint: string }) {
  const { colors, expressive } = useTheme();
  const styles = useMemo(() => makeStyles(colors, expressive), [colors, expressive]);
  return (
    <View style={[styles.badge, { borderColor: tint, backgroundColor: alpha(tint, 0.12) }]}>
      <Text style={[styles.badgeText, { color: tint }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export interface ProgressCardProps {
  badge: React.ReactNode;
  percent: string;
  /** Read instead of the percent text. */
  percentLabel?: string;
  progress: number;
  /** The amount is not known: the bar keeps moving instead of showing a fill. */
  indeterminate?: boolean;
  tone: ProgressTone;
  /** Set only while bytes arrive through Boost or a debrid service: the bar wears the same flow as the list card. */
  flow?: BarFlow | null;
  barLabel: string;
  /** When set, the whole card reads as this one label. */
  accessibilityLabel?: string;
  /** Under the bar: the Compact line, or the torrent's limit row. */
  children?: React.ReactNode;
}

/** The progress card both transfer pages (and the previews in the Download page look sheet) draw: badge and percent, the bar, then what is under it. */
export function ProgressCard({ badge, percent, percentLabel, progress, indeterminate, tone, flow = null, barLabel, accessibilityLabel, children }: ProgressCardProps) {
  const { colors, expressive } = useTheme();
  const styles = useMemo(() => makeStyles(colors, expressive), [colors, expressive]);
  return (
    <View style={styles.summary} accessible={accessibilityLabel ? true : undefined} accessibilityLabel={accessibilityLabel}>
      <View style={styles.summaryTop}>
        {badge}
        <Text style={styles.percent} accessibilityLabel={percentLabel}>
          {percent}
        </Text>
      </View>
      <ProgressBar progress={progress} indeterminate={indeterminate} tone={tone} flow={flow} accessibilityLabel={barLabel} decorative={!!accessibilityLabel} />
      {children}
    </View>
  );
}

const makeStyles = (c: ThemeColors, expressive: boolean) =>
  StyleSheet.create({
    summary: {
      backgroundColor: expressive ? c.surfaceRaised : c.surface,
      borderWidth: expressive ? 0 : 1,
      borderColor: c.border,
      borderRadius: expressive ? M3Radius.extraLarge : radius.lg,
      padding: expressive ? spacing.xl : spacing.lg,
      marginBottom: spacing.md,
      gap: expressive ? spacing.lg : spacing.md,
    },
    summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
    badge: { flexShrink: 1, alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: expressive ? M3Radius.small : radius.sm, borderWidth: 1 },
    badgeText: { ...type.bodyStrong, fontSize: type.size.sm },
    percent: { ...type.monoBold, fontSize: expressive ? type.size.display : type.size.xxl, color: c.text },
  });
