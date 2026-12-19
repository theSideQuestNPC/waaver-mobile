import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, Screen, TextField } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import { openBrowser } from '../utils/browser/openBrowser';
import { haptic } from '../constants/haptics';

interface InspectResult {
  href: string;
  scheme: string;
  host: string;
  port: string;
  path: string;
  queryKeys: string[];
  hash: string;
  contentType?: string;
  contentLength?: string;
  finalUrl?: string;
  status?: number;
  error?: string;
}

function parseUrl(raw: string): InspectResult | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'http:' && u.protocol !== 'https:' && u.protocol !== 'magnet:') return { href: trimmed, scheme: u.protocol.replace(':', ''), host: u.host, port: u.port, path: u.pathname, queryKeys: [...u.searchParams.keys()], hash: u.hash, error: 'Unsupported scheme' };
    return { href: trimmed, scheme: u.protocol.replace(':', ''), host: u.host, port: u.port, path: u.pathname, queryKeys: [...u.searchParams.keys()], hash: u.hash };
  } catch {
    return null;
  }
}

export default function LinkInspectorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ url?: string }>();
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [url, setUrl] = useState(typeof params.url === 'string' ? params.url : '');
  const [result, setResult] = useState<InspectResult | null>(null);
  const [loading, setLoading] = useState(false);

  const inspect = useCallback(async () => {
    const parsed = parseUrl(url);
    if (!parsed) {
      setResult({ href: url, scheme: '', host: '', port: '', path: '', queryKeys: [], hash: '', error: 'Malformed URL' });
      return;
    }
    setResult(parsed);
    if (parsed.scheme !== 'http' && parsed.scheme !== 'https') return;
    setLoading(true);
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(parsed.href, { method: 'HEAD', signal: controller.signal, redirect: 'follow' });
      clearTimeout(t);
      setResult((prev) => prev ? {
        ...prev,
        status: res.status,
        contentType: res.headers.get('content-type') || undefined,
        contentLength: res.headers.get('content-length') || undefined,
        finalUrl: res.url !== parsed.href ? res.url : undefined,
      } : prev);
    } catch (e: any) {
      setResult((prev) => prev ? { ...prev, error: e?.message || 'Network error' } : prev);
    } finally {
      setLoading(false);
    }
  }, [url]);

  const copy = useCallback(async () => {
    const { default: C } = await import('expo-clipboard');
    await C.setStringAsync(url);
    haptic('done');
  }, [url]);

  const sendDownload = useCallback(() => {
    router.push({ pathname: '/add-download', params: { url } } as never);
  }, [router, url]);

  return (
    <SettingsPage title="Link inspector">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <TextField label="URL" value={url} onChangeText={setUrl} placeholder="https://example.com/file.zip" />
        <Button label={loading ? 'Inspecting…' : 'Inspect'} onPress={() => void inspect()} />
      </Card>
      {result ? (
        <Card>
          <Row label="Scheme" value={result.scheme || '—'} colors={colors} />
          <Row label="Host" value={result.host || '—'} colors={colors} />
          <Row label="Port" value={result.port || '—'} colors={colors} />
          <Row label="Path" value={result.path || '—'} colors={colors} />
          <Row label="Query keys" value={result.queryKeys.length ? result.queryKeys.join(', ') : '—'} colors={colors} />
          <Row label="Hash" value={result.hash || '—'} colors={colors} />
          {result.status != null ? <Row label="HTTP status" value={String(result.status)} colors={colors} /> : null}
          {result.contentType ? <Row label="Content-Type" value={result.contentType} colors={colors} /> : null}
          {result.contentLength ? <Row label="Content-Length" value={result.contentLength} colors={colors} /> : null}
          {result.finalUrl ? <Row label="Final URL" value={result.finalUrl} colors={colors} /> : null}
          {result.error ? <Row label="Error" value={result.error} colors={colors} /> : null}
          <View style={s.row}>
            <Button label="Copy" variant="ghost" onPress={() => void copy()} />
            <Button label="Open in browser" variant="ghost" onPress={() => openBrowser(router as any, { url })} />
            <Button label="Send to download" onPress={sendDownload} />
          </View>
        </Card>
      ) : null}
    </SettingsPage>
  );
}

function Row({ label, value, colors }: { label: string; value: string; colors: ThemeColors }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text style={{ ...type.body, color: colors.textMuted, fontSize: type.size.md }}>{label}</Text>
      <Text style={{ ...type.body, color: colors.text, fontSize: type.size.md, flexShrink: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  });
