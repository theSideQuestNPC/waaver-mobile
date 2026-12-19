import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Switch, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, EmptyBlock, IconButton, TextField, Toggle } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import {
  createQueueProfile,
  deleteQueueProfile,
  duplicateQueueProfile,
  getActiveQueueProfileId,
  loadQueueProfiles,
  setActiveQueueProfileId,
  updateQueueProfile,
  type QueueProfile,
} from '../utils/queueProfiles';
import { haptic } from '../constants/haptics';
import { useSettings } from '../context/SettingsContext';

export default function QueueProfilesScreen() {
  const { colors } = useTheme();
  const { settings, updateSettings } = useSettings();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const profiles = useMemo(() => { void version; return loadQueueProfiles(); }, [version]);
  const activeId = useMemo(() => { void version; return getActiveQueueProfileId(); }, [version]);
  const [name, setName] = useState('');
  const [max, setMax] = useState('3');
  const [mobileData, setMobileData] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [editing, setEditing] = useState<QueueProfile | null>(null);

  const save = useCallback(() => {
    const n = name.trim() || 'Profile';
    const m = Math.max(1, Number(max) || 3);
    if (editing) updateQueueProfile(editing.id, { name: n, maxConcurrent: m, mobileData, wifiOnly });
    else createQueueProfile({ name: n, maxConcurrent: m, mobileData, wifiOnly });
    setEditing(null);
    setName('');
    setMax('3');
    setMobileData(true);
    setWifiOnly(false);
    refresh();
    haptic('done');
  }, [editing, name, max, mobileData, wifiOnly, refresh]);

  const activate = useCallback((p: QueueProfile) => {
    setActiveQueueProfileId(p.id);
    updateSettings({
      bandwidth: { ...settings.bandwidth, maxActiveDownloads: p.maxConcurrent },
      network: { ...settings.network, wifiOnly: p.wifiOnly },
    });
    refresh();
    haptic('select');
  }, [settings, updateSettings, refresh]);

  return (
    <SettingsPage title="Queue profiles">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <TextField label="Name" value={name} onChangeText={setName} />
        <TextField label="Max concurrent" value={max} onChangeText={setMax} keyboardType="numeric" />
        <View style={s.toggleRow}>
          <Text style={s.toggleLabel}>Mobile data</Text>
          <Toggle value={mobileData} onValueChange={setMobileData} accessibilityLabel="Mobile data" />
        </View>
        <View style={s.toggleRow}>
          <Text style={s.toggleLabel}>Wi-Fi only</Text>
          <Toggle value={wifiOnly} onValueChange={setWifiOnly} accessibilityLabel="Wi-Fi only" />
        </View>
        <View style={s.row}>
          <Button label={editing ? 'Save' : 'Add'} onPress={save} />
          {editing ? <Button label="Cancel" variant="ghost" onPress={() => { setEditing(null); setName(''); setMax('3'); setMobileData(true); setWifiOnly(false); }} /> : null}
        </View>
      </Card>
      <FlatList
        data={profiles}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <Card>
            <View style={s.item}>
              <View style={{ flex: 1 }}>
                <Text style={s.title}>{item.name}{item.id === activeId ? ' (active)' : ''}</Text>
                <Text style={s.sub}>Max concurrent: {item.maxConcurrent} · Mobile data: {item.mobileData ? 'on' : 'off'} · Wi-Fi only: {item.wifiOnly ? 'on' : 'off'}</Text>
              </View>
              <View style={s.actions}>
                <IconButton icon="pencil" accessibilityLabel="Edit profile" onPress={() => { setEditing(item); setName(item.name); setMax(String(item.maxConcurrent)); setMobileData(item.mobileData); setWifiOnly(item.wifiOnly); }} />
                <IconButton icon="copy" accessibilityLabel="Duplicate profile" onPress={() => { duplicateQueueProfile(item.id); refresh(); }} />
                {item.id !== 'default' ? <IconButton icon="trash" accessibilityLabel="Delete profile" onPress={() => { deleteQueueProfile(item.id); refresh(); }} /> : null}
                <Button label={item.id === activeId ? 'Active' : 'Use'} variant="ghost" onPress={() => activate(item)} />
              </View>
            </View>
          </Card>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      />
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { ...type.bodyStrong, color: c.text, fontSize: type.size.lg },
    sub: { ...type.body, color: c.textMuted, fontSize: type.size.sm },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs },
    toggleLabel: { ...type.body, color: c.text, fontSize: type.size.base },
  });
