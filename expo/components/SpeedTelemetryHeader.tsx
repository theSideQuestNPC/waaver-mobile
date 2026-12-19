import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { M3Radius } from '../constants/shapesM3';
import { ThemeColors, radius, spacing, type } from '../constants/theme';
import { formatSpeed } from '../constants/format';
import { useEngineTelemetryTick } from '../context/EngineContext';
import { shouldRecordSpeedSample } from '../utils/speedTelemetry';
import { Button } from './ui';

export interface SpeedTelemetryHeaderProps {
  downloadBytes: number;
  uploadBytes: number;
  /** Show Pause all when something is running, otherwise Resume all. */
  canPause: boolean;
  canResume: boolean;
  onPauseAll: () => void;
  onResumeAll: () => void;
}

interface SpeedSample {
  at: number;
  download: number;
  upload: number;
}

const HISTORY_LIMIT = 61;
const HISTORY_WINDOW_MS = 60_000;
const PLOT_WIDTH = 320;
const PLOT_HEIGHT = 56;

function smoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const previous = points[i - 1] ?? points[i];
    const start = points[i];
    const end = points[i + 1];
    const next = points[i + 2] ?? end;
    const control1 = { x: start.x + (end.x - previous.x) / 6, y: start.y + (end.y - previous.y) / 6 };
    const control2 = { x: end.x - (next.x - start.x) / 6, y: end.y - (next.y - start.y) / 6 };
    path += ` C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${end.x} ${end.y}`;
  }
  return path;
}

export function SpeedTelemetryHeader({ downloadBytes, uploadBytes, canPause, canResume, onPauseAll, onResumeAll }: SpeedTelemetryHeaderProps) {
  const { colors, expressive } = useTheme();
  const styles = useMemo(() => makeStyles(colors, expressive), [colors, expressive]);
  const action = canPause
    ? <Button label="Pause all" variant="secondary" icon="pause" onPress={onPauseAll} />
    : canResume
      ? <Button label="Resume all" variant="secondary" icon="play" onPress={onResumeAll} />
      : null;

  if (expressive) {
    return <ExpressiveSpeedTelemetryHeader downloadBytes={downloadBytes} uploadBytes={uploadBytes} action={action} />;
  }

  return (
    <View style={styles.strip}>
      <View style={styles.speeds}>
        <Text style={[styles.speed, { color: colors.download }]} accessibilityLabel={`Download ${formatSpeed(downloadBytes)}`}>
          {`↓ ${formatSpeed(downloadBytes)}`}
        </Text>
        <Text style={[styles.speed, { color: colors.upload }]} accessibilityLabel={`Upload ${formatSpeed(uploadBytes)}`}>
          {`↑ ${formatSpeed(uploadBytes)}`}
        </Text>
      </View>
      {action}
    </View>
  );
}

function ExpressiveSpeedTelemetryHeader({
  downloadBytes,
  uploadBytes,
  action,
}: {
  downloadBytes: number;
  uploadBytes: number;
  action: React.ReactNode;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors, true), [colors]);
  const [history, setHistory] = useState<SpeedSample[]>([]);
  const telemetryTick = useEngineTelemetryTick();
  const lastSampledTick = useRef(telemetryTick);
  const [isActive, setIsActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      const active = state === 'active';
      setIsActive(active);
      if (active) {
        const now = Date.now();
        setHistory((previous) => previous.filter((point) => now - point.at >= 0 && now - point.at <= HISTORY_WINDOW_MS));
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (isActive) lastSampledTick.current = telemetryTick;
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setHistory((previous) => previous.filter((point) => now - point.at >= 0 && now - point.at <= HISTORY_WINDOW_MS));
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive]);

  useEffect(() => {
    if (!isActive || !shouldRecordSpeedSample(isActive, telemetryTick, lastSampledTick.current)) return;
    lastSampledTick.current = telemetryTick;
    const at = Date.now();
    setHistory((previous) => [
      ...previous.filter((point) => at - point.at >= 0 && at - point.at <= HISTORY_WINDOW_MS).slice(-(HISTORY_LIMIT - 1)),
      { at, download: downloadBytes, upload: uploadBytes },
    ]);
  }, [downloadBytes, uploadBytes, isActive, telemetryTick]);

  const peak = history.reduce((maximum, sample) => Math.max(maximum, sample.download, sample.upload), 0);
  const scale = Math.max(1, peak);
  const now = Date.now();
  const pointsFor = (key: keyof SpeedSample) =>
    history.map((sample) => ({
      x: Math.max(0, Math.min(PLOT_WIDTH, ((sample.at - (now - HISTORY_WINDOW_MS)) / HISTORY_WINDOW_MS) * PLOT_WIDTH)),
      y: PLOT_HEIGHT - (sample[key] / scale) * (PLOT_HEIGHT - 4),
    }));
  const downloadPath = smoothPath(pointsFor('download'));
  const uploadPath = smoothPath(pointsFor('upload'));
  const downloadArea = downloadPath
    ? `${downloadPath} L ${PLOT_WIDTH} ${PLOT_HEIGHT} L 0 ${PLOT_HEIGHT} Z`
    : '';
  const [heroValue, heroUnit] = formatSpeed(downloadBytes).split(' ');
  return (
    <View style={styles.card} accessibilityLabel={`Download speed ${formatSpeed(downloadBytes)}, upload speed ${formatSpeed(uploadBytes)}`}>
      <View style={styles.cardHeading}>
        <Text style={styles.eyebrow}>Downloading now</Text>
        <View style={styles.peakPill}>
          <Text style={styles.peakText}>Peak {formatSpeed(peak)}</Text>
        </View>
      </View>
      <Text style={styles.heroSpeed} accessibilityLabel={`Download ${formatSpeed(downloadBytes)}`}>
        {heroValue}
        <Text style={styles.heroUnit}> {heroUnit}</Text>
      </Text>
      <View style={styles.plot} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {history.length === 0 ? (
          <View style={styles.plotEmpty} />
        ) : (
          <Svg width="100%" height={PLOT_HEIGHT} viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`} preserveAspectRatio="none">
            <Path d={downloadArea} fill={colors.onAccent} opacity={0.14} />
            <Path d={downloadPath} fill="none" stroke={colors.onAccent} strokeWidth={2.4} />
            <Path d={uploadPath} fill="none" stroke={colors.onAccent} strokeWidth={1.6} strokeDasharray="4 5" opacity={0.65} />
          </Svg>
        )}
      </View>
      <View style={styles.plotTimes} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.plotTime}>60S AGO</Text>
        <Text style={styles.plotTime}>NOW</Text>
      </View>
      <View style={styles.footer}>
        <View style={styles.speedFacts}>
          <Text style={styles.downloadSpeed} accessibilityLabel={`Download ${formatSpeed(downloadBytes)}`}>↓ {formatSpeed(downloadBytes)}</Text>
          <Text style={styles.uploadSpeed} accessibilityLabel={`Upload ${formatSpeed(uploadBytes)}`}>↑ {formatSpeed(uploadBytes)}</Text>
        </View>
        {action}
      </View>
    </View>
  );
}

const makeStyles = (c: ThemeColors, expressive: boolean) =>
  StyleSheet.create({
    strip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      backgroundColor: c.bg,
    },
    speeds: { flexDirection: 'row', gap: spacing.lg, flexShrink: 1 },
    speed: { ...type.monoBold, fontSize: type.size.md },
    card: {
      marginHorizontal: spacing.lg,
      marginVertical: spacing.sm,
      padding: spacing.xl,
      gap: spacing.sm,
      backgroundColor: expressive ? c.accent : c.surface,
      borderWidth: expressive ? 0 : 1,
      borderColor: c.border,
      borderRadius: expressive ? M3Radius.extraLargePlus : radius.lg,
    },
    cardHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    eyebrow: {
      ...type.monoBold,
      fontSize: type.size.sm,
      color: expressive ? c.onAccent : c.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    peakPill: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: M3Radius.full,
      backgroundColor: expressive ? c.onAccent : c.surfaceRaised,
    },
    peakText: { ...type.monoBold, fontSize: type.size.xs, color: expressive ? c.accent : c.textMuted },
    heroSpeed: {
      ...type.monoBold,
      fontSize: type.size.display,
      color: expressive ? c.onAccent : c.text,
      lineHeight: type.size.display * 1.15,
    },
    heroUnit: { ...type.monoBold, fontSize: type.size.md },
    plot: {
      height: PLOT_HEIGHT,
      justifyContent: 'flex-end',
      overflow: 'hidden',
      borderBottomWidth: 1,
      borderColor: expressive ? c.onAccent : c.border,
      opacity: expressive ? 0.95 : 1,
    },
    plotEmpty: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, backgroundColor: expressive ? c.onAccent : c.border },
    plotTimes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
    plotTime: { ...type.monoBold, fontSize: type.size.xs, color: expressive ? c.onAccent : c.textMuted, opacity: 0.72 },
    footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    speedFacts: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md, flexShrink: 1 },
    downloadSpeed: { ...type.monoBold, fontSize: type.size.sm, color: expressive ? c.onAccent : c.download, flexShrink: 1 },
    uploadSpeed: { ...type.monoBold, fontSize: type.size.sm, color: expressive ? c.onAccent : c.upload, flexShrink: 1 },
  });
