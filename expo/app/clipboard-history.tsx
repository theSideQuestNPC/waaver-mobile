import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, EmptyBlock, IconButton, Screen, TextField } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import {
  clearClipboardHistory,
  loadClipboardHistory,
  removeClipboardEntry,
  searchClipboardHistory,
  touchClipboardEntry,
  type ClipboardEntry,
} from '../utils/clipboardHistory';
import { clipboardRoute } from '../constants/clipboardCopy';
import { haptic } from '../constants/haptics';

const emptyCopy = { title: 'No clipboard history', body: 'Copied text and links appear here.' };

export default function ClipboardHistoryScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [query, setQuery] = useState('');
  const [version, setVersion] = useState(0);
  const entries = useMemo(() => {
    void version;
    return searchClipboardHistory(query);
  }, [query, version]);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const copyAgain = useCallback(async (e: ClipboardEntry) => {
    await Clipboard.setStringAsync(e.text);
    touchClipboardEntry(e.id);
    refresh();
    haptic('done');
  }, [refresh]);

  const remove = useCallback((id: string) => {
    removeClipboardEntry(id);
    refresh();
  }, [refresh]);

  const clearAll = useCallback(() => {
    clearClipboardHistory();
    refresh();
  }, [refresh]);

  const sendToDownload = useCallback((e: ClipboardEntry) => {
    touchClipboardEntry(e.id);
    const r = clipboardRoute(e.text);
    router.push(r as never);
  }, []);

  return (
    <SettingsPage title="Clipboard history">
      <Stack.Screen options={{ headerShown: false }} />
      <View style={s.toolbar}>
        <TextField value={query} onChangeText={setQuery} placeholder="Search history" style={s.search} />
        <Button label="Clear all" variant="ghost" onPress={clearAll} accessibilityLabel="Clear clipboard history" />
      </View>
      {entries.length === 0 ? (
        <EmptyBlock icon="download" title={emptyCopy.title} body={emptyCopy.body} />
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(e) => e.id}
          renderItem={({ item }) => (
            <Card>
              <View style={s.row}>
                <View style={s.textWrap}>
                  <Text style={s.kind}>{item.kind.toUpperCase()}</Text>
                  <Text style={s.text} numberOfLines={3}>{item.text}</Text>
                  <Text style={s.meta}>{new Date(item.lastUsedAt).toLocaleString()} · {item.count}x</Text>
                </View>
                <View style={s.actions}>
                  <IconButton icon="copy" accessibilityLabel="Copy again" onPress={() => void copyAgain(item)} />
                  {item.kind === 'url' ? (
                    <IconButton icon="download" accessibilityLabel="Send to download" onPress={() => sendToDownload(item)} />
                  ) : null}
                  <IconButton icon="trash" accessibilityLabel="Delete entry" onPress={() => remove(item.id)} />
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
    toolbar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
    search: { flex: 1 },
    row: { flexDirection: 'row', gap: spacing.sm },
    textWrap: { flex: 1 },
    kind: { ...type.mono, fontSize: type.size.xs, color: c.accent },
    text: { ...type.body, color: c.text, fontSize: type.size.base },
    meta: { ...type.body, color: c.textMuted, fontSize: type.size.xs, marginTop: 2 },
    actions: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  });
