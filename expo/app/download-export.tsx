import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import * as FileSystem from 'expo-file-system/legacy';
import { useTheme } from '../context/ThemeContext';
import { useMaglevEngine } from '../context/EngineContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, EmptyBlock, Screen, SegmentedControl } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import { haptic } from '../constants/haptics';

type Format = 'json' | 'csv';

function csvEscape(v: unknown): string {
  const s = v == null ? '' : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const emptyCopy = { title: 'No downloads', body: 'Nothing to export yet.' };

export default function DownloadExportScreen() {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const { downloads } = useMaglevEngine();
  const [format, setFormat] = useState<Format>('json');
  const [status, setStatus] = useState<string | null>(null);
  const [fileUri, setFileUri] = useState<string | null>(null);

  const build = useCallback(async () => {
    const rows = (downloads || []).map((d: any) => ({
      id: d.id,
      name: d.name,
      url: d.secretLink ? '' : (d.urlDisplay || ''),
      state: d.state,
      size: d.size,
      downloaded: d.downloaded,
      folder: d.folder,
      addedAt: d.addedAt,
      pausedBy: d.pausedBy,
      downLimitBps: d.downLimitBps,
      resumable: d.resumable,
    }));
    if (rows.length === 0) {
      setStatus('No downloads to export.');
      setFileUri(null);
      return;
    }
    let content = '';
    let ext = 'json';
    if (format === 'json') {
      content = JSON.stringify(rows, null, 2);
      ext = 'json';
    } else {
      const headers = Object.keys(rows[0]);
      const lines = [headers.map(csvEscape).join(',')];
      for (const r of rows) lines.push(headers.map((h) => csvEscape((r as any)[h])).join(','));
      content = lines.join('\n');
      ext = 'csv';
    }
    const uri = `${FileSystem.cacheDirectory}waaver-downloads-${Date.now()}.${ext}`;
    await FileSystem.writeAsStringAsync(uri, content, { encoding: FileSystem.EncodingType.UTF8 });
    setFileUri(uri);
    setStatus(`Exported ${rows.length} downloads.`);
    haptic('done');
  }, [downloads, format]);

  const share = useCallback(async () => {
    if (!fileUri) return;
    try {
      await Share.share({ url: fileUri, title: 'Waaver downloads export' });
    } catch {
      setStatus('Sharing failed.');
    }
  }, [fileUri]);

  return (
    <SettingsPage title="Export downloads">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <SegmentedControl
          options={[{ value: 'json', label: 'JSON' }, { value: 'csv', label: 'CSV' }]}
          value={format}
          onChange={(v) => setFormat(v as Format)}
        />
        <View style={s.row}>
          <Button label="Build export" onPress={() => void build()} />
          <Button label="Share / Save" variant="ghost" onPress={() => void share()} disabled={!fileUri} />
        </View>
        {status ? <Text style={s.status}>{status}</Text> : null}
        {(downloads || []).length === 0 ? <EmptyBlock icon="download" title={emptyCopy.title} body={emptyCopy.body} /> : null}
      </Card>
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    status: { ...type.body, color: c.textMuted, fontSize: type.size.sm, marginTop: spacing.sm },
  });
