import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { maglevEngine, type ResolveActivity } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { M3Radius } from '../../constants/shapesM3';

import { ThemeColors, spacing, touch, type } from '../../constants/theme';
import { useForegroundPoll } from '../../utils/useForegroundPoll';
import { sameFields } from '../transfers/snapshots';
import { Button, ProgressBar } from '../ui';
import { M3Card, M3Progress, M3Surface } from '../m3';
import { PixelIcon } from '../PixelIcon';

/** The secondary action appears after this long. */
const START_NOW_AFTER_MS = 5000;
const POLL_MS = 1000;

interface Props {
  /** 40-char info-hash of the magnet being resolved, or null for sources that show no activity. */
  infoHash: string | null;
  /** True once the user tapped Start now and the cancel plus add are running. */
  starting: boolean;
  onStartNow: () => void;
  onCancel: () => void;
  /** Shown while sort-by-type waits for file metadata ("Folder: picked when it starts"). */
  sortNote?: string | null;
}

function clock(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

type ActivitySnapshot = Pick<ResolveActivity, 'peersFound' | 'dht'>;

/** Resolving block of the Add screen. Polls what the engine can see, never guesses. */
export function ResolveProgress({ infoHash, starting, onStartNow, onCancel, sortNote }: Props) {
  const { colors, expressive } = useTheme();
  const styles = useMemo(() => makeStyles(colors, expressive), [colors, expressive]);
  const focused = useIsFocused();
  const [activity, setActivity] = useState<ActivitySnapshot | null | undefined>(undefined);
  const [elapsed, setElapsed] = useState(0);
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    startedAtRef.current = Date.now();
    setElapsed(0);
    setActivity(undefined);
  }, [infoHash]);

  const updateClock = useCallback(() => {
    setElapsed(Date.now() - startedAtRef.current);
  }, []);

  const pollActivity = useCallback(
    async (isAlive: () => boolean) => {
      if (!infoHash) return;
      try {
        const res = await maglevEngine.getResolveActivity(infoHash);
        if (!isAlive()) return;
        const next: ActivitySnapshot | null = res.ok ? { peersFound: res.peersFound, dht: res.dht } : null;
        setActivity((prev) => {
          if (prev === next) return prev;
          if (prev && next && sameFields(prev, next)) return prev;
          return next;
        });
      } catch {
        if (!isAlive()) return;
        setActivity((prev) => (prev === null ? prev : null));
      }
    },
    [infoHash],
  );

  useForegroundPoll(updateClock, { enabled: focused, intervalMs: POLL_MS, resetKey: infoHash });
  useForegroundPoll(pollActivity, { enabled: focused && !!infoHash, intervalMs: POLL_MS, resetKey: infoHash });

  let line: string | null = null;
  if (infoHash && activity !== undefined) {
    line = activity && activity.dht ? `Looking for people sharing it${activity.peersFound > 0 ? ` · trying ${activity.peersFound.toLocaleString('en-US')} ${activity.peersFound === 1 ? 'address' : 'addresses'}` : ''}` : 'Asking trackers…';
  }
  const showStartNow = !!infoHash && elapsed >= START_NOW_AFTER_MS;

  if (expressive) {
    return (
      <View style={styles.expressiveWrap} accessibilityLiveRegion="polite">
        <M3Card variant="tonal" elevated style={styles.expressiveCard}>
          <View style={styles.expressiveHero}>
            <View style={styles.heroMark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <M3Progress type="circular" size={56} style={styles.heroProgress} />
              <View style={styles.heroIcon}>
                <PixelIcon name="priority-first" size={24} color={colors.onAccent} />
              </View>
            </View>
            <Text style={styles.expressiveHeading} accessibilityRole="header">
              {infoHash ? 'Finding your torrent' : 'Getting torrent info'}
            </Text>
            <Text style={styles.expressiveBody}>
              {infoHash ? 'You can start now and choose files later.' : 'Preparing the download details.'}
            </Text>
          </View>
          {line ? (
            <M3Surface level="low" style={styles.activity}>
              <PixelIcon name={activity && activity.dht ? 'peers' : 'network'} size={20} color={colors.accentText} />
              <Text style={styles.expressiveBody}>{line}</Text>
            </M3Surface>
          ) : null}
          <View style={styles.timerPill}>
            <PixelIcon name="clock" size={16} color={colors.textMuted} />
            <Text style={styles.timer} accessibilityLabel={`${Math.floor(elapsed / 1000)} seconds`}>{clock(elapsed)}</Text>
          </View>
          <Text style={styles.expressiveBody}>This can take up to a minute for magnet links.</Text>
          {sortNote ? <Text style={styles.expressiveBody}>{sortNote}</Text> : null}
        </M3Card>
        <View style={styles.expressiveActions}>
          {showStartNow ? (
            <>
              <View style={styles.expressiveAction}>
                <Button label="Cancel" variant="secondary" size="lg" fullWidth disabled={starting} onPress={onCancel} />
              </View>
              <View style={styles.expressiveAction}>
                <Button label="Start now" size="lg" loading={starting} fullWidth onPress={onStartNow} />
              </View>
            </>
          ) : (
            <Button label="Cancel" variant="secondary" size="lg" fullWidth disabled={starting} onPress={onCancel} />
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.centered} accessibilityLiveRegion="polite">
      <Text style={styles.heading}>Getting torrent info…</Text>
      <View style={styles.loadingBar}>
        <ProgressBar indeterminate decorative />
      </View>
      {line ? (
        <View style={styles.row}>
          <PixelIcon name={activity && activity.dht ? 'peers' : 'network'} size={16} color={colors.textMuted} />
          <Text style={styles.body}>{line}</Text>
        </View>
      ) : null}
      <View style={styles.row}>
        <PixelIcon name="clock" size={16} color={colors.textMuted} />
        <Text style={styles.timer} accessibilityLabel={`${Math.floor(elapsed / 1000)} seconds`}>{clock(elapsed)}</Text>
      </View>
      <Text style={styles.body}>This can take up to a minute for magnet links.</Text>
      {sortNote ? <Text style={styles.body}>{sortNote}</Text> : null}
      {showStartNow ? (
        <Button label="Start now, choose files later" variant="secondary" loading={starting} onPress={onStartNow} />
      ) : null}
      <Button label="Cancel" variant="ghost" disabled={starting} onPress={onCancel} />
    </View>
  );
}

const makeStyles = (c: ThemeColors, expressive: boolean) =>
  StyleSheet.create({
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, paddingHorizontal: spacing.xxxl },
    heading: { ...type.bodyStrong, fontSize: type.size.xl, color: c.text, textAlign: 'center' },
    loadingBar: { width: '70%' },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    body: { ...type.body, fontSize: type.size.md, color: c.textMuted, textAlign: 'center' },
    timer: { ...type.mono, fontSize: type.size.sm, color: c.textMuted },
    expressiveWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl, gap: spacing.xl },
    expressiveCard: { alignItems: 'center', gap: spacing.lg, padding: spacing.xl, borderRadius: M3Radius.extraLargePlus },
    expressiveHero: { alignItems: 'center', gap: spacing.md },
    heroMark: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
    heroProgress: { position: 'absolute' },
    heroIcon: { width: 40, height: 40, borderRadius: M3Radius.medium, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
    expressiveHeading: { ...type.heading, fontSize: type.size.xxl, color: c.text, textAlign: 'center' },
    expressiveBody: { ...type.body, fontSize: type.size.md, color: c.textMuted, textAlign: 'center', flexShrink: 1 },
    activity: { width: '100%', minHeight: touch.min, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: M3Radius.large },
    timerPill: { minHeight: touch.min, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: M3Radius.full, backgroundColor: c.surface },
    expressiveActions: { flexDirection: 'row', gap: spacing.md },
    expressiveAction: { flex: 1 },
  });
