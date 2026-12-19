import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, EmptyBlock, IconButton } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import {
  loadQuickActions,
  quickActionById,
  QUICK_ACTION_CATALOG,
  resetQuickActions,
  saveQuickActions,
  type QuickActionId,
} from '../utils/quickActions';
import { haptic } from '../constants/haptics';

const emptyCopy = { title: 'None', body: 'Add actions below.' };

export default function QuickActionsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const selected = useMemo(() => { void version; return loadQuickActions(); }, [version]);

  const move = useCallback((index: number, dir: -1 | 1) => {
    const next = [...selected];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    saveQuickActions(next);
    refresh();
  }, [selected, refresh]);

  const remove = useCallback((id: QuickActionId) => {
    saveQuickActions(selected.filter((x) => x !== id));
    refresh();
  }, [selected, refresh]);

  const add = useCallback((id: QuickActionId) => {
    if (selected.includes(id)) return;
    saveQuickActions([...selected, id]);
    refresh();
  }, [selected, refresh]);

  const available = QUICK_ACTION_CATALOG.filter((c) => !selected.includes(c.id));

  return (
    <SettingsPage title="Quick actions">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <Text style={s.title}>Selected</Text>
        {selected.length === 0 ? <EmptyBlock icon="download" title={emptyCopy.title} body={emptyCopy.body} /> : null}
        <FlatList
          data={selected}
          keyExtractor={(id) => id}
          renderItem={({ item, index }) => {
            const a = quickActionById(item);
            return (
              <View style={s.row}>
                <Text style={s.label}>{a?.label || item}</Text>
                <View style={s.actions}>
                  <IconButton icon="arrow-up" accessibilityLabel="Move up" onPress={() => move(index, -1)} />
                  <IconButton icon="arrow-down" accessibilityLabel="Move down" onPress={() => move(index, 1)} />
                  <IconButton icon="trash" accessibilityLabel="Remove action" onPress={() => remove(item)} />
                </View>
              </View>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.xs }} />}
        />
      </Card>
      <Card>
        <Text style={s.title}>Available</Text>
        {available.length === 0 ? <Text style={s.sub}>All actions selected.</Text> : null}
        <FlatList
          data={available}
          keyExtractor={(a) => a.id}
          renderItem={({ item }) => (
            <View style={s.row}>
              <Text style={s.label}>{item.label}</Text>
              <Button label="Add" variant="ghost" onPress={() => add(item.id)} />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: spacing.xs }} />}
        />
      </Card>
      <Button label="Reset to default" variant="secondary" onPress={() => { resetQuickActions(); refresh(); }} />
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    title: { ...type.bodyStrong, color: c.text, fontSize: type.size.base, marginBottom: spacing.sm },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs },
    label: { ...type.body, color: c.text, fontSize: type.size.base },
    sub: { ...type.body, color: c.textMuted, fontSize: type.size.sm },
    actions: { flexDirection: 'row', gap: spacing.xs },
  });
