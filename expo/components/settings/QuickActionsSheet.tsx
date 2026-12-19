import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing } from '../../constants/theme';
import { IconActionRow, Sheet } from '../ui';
import {
  loadQuickActions,
  quickActionById,
  QUICK_ACTION_CATALOG,
  type QuickActionId,
} from '../../utils/quickActions';
import { haptic } from '../../constants/haptics';

export interface QuickActionsSheetProps {
  visible: boolean;
  onClose: () => void;
  /** The header button that opened the sheet, so focus goes back to it on close. */
  returnFocusRef?: React.RefObject<any>;
}

/**
 * Quick actions sheet: displays the user's saved shortcuts as icon actions.
 * Opens from the Transfers menu or a quick-access button.
 */
export function QuickActionsSheet(p: QuickActionsSheetProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const selected = loadQuickActions();

  const run = useCallback((route: string) => {
    p.onClose();
    haptic('select');
    router.push(route as never);
  }, [p, router]);

  const actions = useMemo(() => {
    return selected.map((id) => {
      const a = quickActionById(id);
      return {
        key: id,
        icon: (a?.icon as any) || 'download',
        label: a?.label || id,
        onPress: () => a && run(a.route),
      };
    });
  }, [selected, run]);

  return (
    <Sheet visible={p.visible} onClose={p.onClose} title="Quick actions" stableHeight returnFocusRef={p.returnFocusRef}>
      {actions.length === 0 ? (
        <View style={styles.empty}>
          <IconActionRow
            actions={[
              {
                key: 'add-download',
                icon: 'download',
                label: 'Add download',
                onPress: () => run('/add-download'),
              },
              {
                key: 'browser',
                icon: 'browser',
                label: 'Browser',
                onPress: () => run('/browser'),
              },
              {
                key: 'search',
                icon: 'search',
                label: 'Search',
                onPress: () => run('/(tabs)/search'),
              },
            ]}
          />
        </View>
      ) : (
        <IconActionRow actions={actions} />
      )}
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    empty: { padding: spacing.lg },
  });
