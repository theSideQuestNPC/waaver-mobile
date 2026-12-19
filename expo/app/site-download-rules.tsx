import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Switch, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, EmptyBlock, IconButton, Screen, TextField } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import {
  addSiteDownloadRule,
  loadSiteDownloadRules,
  normalizeOrigin,
  removeSiteDownloadRule,
  updateSiteDownloadRule,
  type SiteDownloadRule,
} from '../utils/siteDownloadRules';
import { haptic } from '../constants/haptics';

const emptyCopy = { title: 'No site rules', body: 'Add a rule to customize downloads per site.' };

export default function SiteDownloadRulesScreen() {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const rules = useMemo(() => { void version; return loadSiteDownloadRules(); }, [version]);
  const [host, setHost] = useState('');
  const [parts, setParts] = useState('');

  const add = useCallback(() => {
    const origin = normalizeOrigin(host);
    if (!origin) return;
    addSiteDownloadRule({ origin, parts: parts ? Number(parts) : undefined, enabled: true });
    setHost('');
    setParts('');
    refresh();
    haptic('done');
  }, [host, parts, refresh]);

  return (
    <SettingsPage title="Site download rules">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <TextField label="Site origin" value={host} onChangeText={setHost} placeholder="example.com" />
        <TextField label="Parts (optional)" value={parts} onChangeText={setParts} keyboardType="numeric" />
        <Button label="Add rule" onPress={add} />
      </Card>
      {rules.length === 0 ? (
        <EmptyBlock icon="download" title={emptyCopy.title} body={emptyCopy.body} />
      ) : (
        <FlatList
          data={rules}
          keyExtractor={(r) => r.id}
          renderItem={({ item }) => (
            <Card>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>{item.origin}</Text>
                  <Text style={s.sub}>{item.enabled ? 'Enabled' : 'Disabled'}{item.parts ? ` · ${item.parts} parts` : ''}</Text>
                </View>
                <Switch value={item.enabled} onValueChange={(v) => { updateSiteDownloadRule(item.id, { enabled: v }); refresh(); }} />
                <IconButton icon="trash" accessibilityLabel="Delete rule" onPress={() => { removeSiteDownloadRule(item.id); refresh(); }} />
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
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { ...type.bodyStrong, color: c.text, fontSize: type.size.lg },
    sub: { ...type.body, color: c.textMuted, fontSize: type.size.sm },
  });
