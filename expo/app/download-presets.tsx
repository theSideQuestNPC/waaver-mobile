import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Switch, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, EmptyBlock, IconButton, Screen, TextField, Toggle } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import {
  createDownloadPreset,
  deleteDownloadPreset,
  duplicateDownloadPreset,
  getActivePresetId,
  loadDownloadPresets,
  setActivePresetId,
  updateDownloadPreset,
  type DownloadPreset,
} from '../utils/downloadPresets';
import { haptic } from '../constants/haptics';
import { useSettings } from '../context/SettingsContext';
import { formatBytes } from '../constants/format';

const emptyCopy = { title: 'No presets', body: 'Create one to reuse download settings.' };

export default function DownloadPresetsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { settings, updateSettings } = useSettings();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const presets = useMemo(() => { void version; return loadDownloadPresets(); }, [version]);
  const activeId = useMemo(() => { void version; return getActivePresetId(); }, [version]);
  const [editing, setEditing] = useState<DownloadPreset | null>(null);
  const [name, setName] = useState('');
  const [parts, setParts] = useState('4');
  const [downLimit, setDownLimit] = useState('0');
  const [folder, setFolder] = useState('');

  const startCreate = useCallback(() => {
    setEditing(null);
    setName('New preset');
    setParts('4');
    setDownLimit('0');
    setFolder('');
  }, []);

  const save = useCallback(() => {
    const n = name.trim() || 'Preset';
    const p = Math.max(1, Number(parts) || 4);
    const d = Math.max(0, Number(downLimit) || 0);
    const f = folder.trim() || null;
    if (editing) updateDownloadPreset(editing.id, { name: n, parts: p, downLimitBps: d, folder: f });
    else createDownloadPreset({ name: n, parts: p, downLimitBps: d, folder: f });
    setEditing(null);
    refresh();
    haptic('done');
  }, [editing, name, parts, downLimit, folder, refresh]);

  const edit = useCallback((p: DownloadPreset) => {
    setEditing(p);
    setName(p.name);
    setParts(String(p.parts));
    setDownLimit(String(p.downLimitBps));
    setFolder(p.folder || '');
  }, []);

  return (
    <SettingsPage title="Download presets">
      <Stack.Screen options={{ headerShown: false }} />
      <View style={s.toolbar}>
        <Button label="New preset" onPress={startCreate} />
      </View>
      {(editing || name) && (
        <Card>
          <TextField label="Name" value={name} onChangeText={setName} />
          <TextField label="Parts" value={parts} onChangeText={setParts} keyboardType="numeric" />
          <TextField label="Download limit (bytes/s, 0 = unlimited)" value={downLimit} onChangeText={setDownLimit} keyboardType="numeric" />
          <TextField label="Folder path (optional)" value={folder} onChangeText={setFolder} placeholder="Leave empty for default" />
          <View style={s.row}>
            <Button label="Save" onPress={save} />
            <Button label="Cancel" variant="ghost" onPress={() => { setEditing(null); setName(''); setParts('4'); setDownLimit('0'); setFolder(''); }} />
          </View>
        </Card>
      )}
      {presets.length === 0 ? (
        <EmptyBlock icon="download" title={emptyCopy.title} body={emptyCopy.body} />
      ) : (
        <FlatList
          data={presets}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => (
            <Card>
              <View style={s.item}>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>{item.name}{item.id === activeId ? ' (active)' : ''}</Text>
                  <Text style={s.sub}>Parts: {item.parts} · Limit: {item.downLimitBps > 0 ? formatBytes(item.downLimitBps) + '/s' : 'Unlimited'}</Text>
                  {item.folder ? <Text style={s.sub}>{item.folder}</Text> : null}
                </View>
                <View style={s.actions}>
                  <IconButton icon="pencil" accessibilityLabel="Edit preset" onPress={() => edit(item)} />
                  <IconButton icon="copy" accessibilityLabel="Duplicate preset" onPress={() => { duplicateDownloadPreset(item.id); refresh(); }} />
                  {item.id !== 'default' ? (
                    <IconButton icon="trash" accessibilityLabel="Delete preset" onPress={() => { deleteDownloadPreset(item.id); refresh(); }} />
                  ) : null}
                  <Button label={item.id === activeId ? 'Active' : 'Use'} variant={item.id === activeId ? 'secondary' : 'ghost'} onPress={() => { setActivePresetId(item.id); updateSettings({ bandwidth: { ...settings.bandwidth, downloadLimitBytesPerSec: item.downLimitBps } }); refresh(); }} />
                </View>
              </View>
            </Card>
          )}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    toolbar: { marginBottom: spacing.md },
    row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { ...type.bodyStrong, color: c.text, fontSize: type.size.lg },
    sub: { ...type.body, color: c.textMuted, fontSize: type.size.sm },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  });
