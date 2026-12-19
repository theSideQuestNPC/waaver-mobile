import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { Button, EmptyBlock, IconButton, TextField } from '../components/ui';
import { Card, SettingsPage } from '../components/settings/SettingsParts';
import {
  createFilenameTemplate,
  deleteFilenameTemplate,
  getDefaultTemplateId,
  loadFilenameTemplates,
  renderFilenameTemplate,
  setDefaultTemplateId,
  updateFilenameTemplate,
  TEMPLATE_TOKENS,
  type FilenameTemplate,
} from '../utils/filenameTemplates';
import { haptic } from '../constants/haptics';

export default function FilenameTemplatesScreen() {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const templates = useMemo(() => { void version; return loadFilenameTemplates(); }, [version]);
  const defaultId = useMemo(() => { void version; return getDefaultTemplateId(); }, [version]);
  const [name, setName] = useState('');
  const [pattern, setPattern] = useState('{name}');
  const [editing, setEditing] = useState<FilenameTemplate | null>(null);

  const save = useCallback(() => {
    const n = name.trim() || 'Template';
    const p = pattern.trim() || '{name}';
    if (editing) updateFilenameTemplate(editing.id, { name: n, pattern: p });
    else createFilenameTemplate({ name: n, pattern: p });
    setEditing(null);
    setName('');
    setPattern('{name}');
    refresh();
    haptic('done');
  }, [editing, name, pattern, refresh]);

  const preview = renderFilenameTemplate(pattern || '{name}', { name: 'example', host: 'example.com', ext: '.mp4' });

  return (
    <SettingsPage title="Filename templates">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <TextField label="Name" value={name} onChangeText={setName} />
        <TextField label="Pattern" value={pattern} onChangeText={setPattern} />
        <Text style={s.hint}>Tokens: {TEMPLATE_TOKENS.join(' ')}</Text>
        <Text style={s.hint}>Preview: {preview}</Text>
        <View style={s.row}>
          <Button label={editing ? 'Save' : 'Add'} onPress={save} />
          {editing ? <Button label="Cancel" variant="ghost" onPress={() => { setEditing(null); setName(''); setPattern('{name}'); }} /> : null}
        </View>
      </Card>
      <FlatList
        data={templates}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <Card>
            <View style={s.item}>
              <View style={{ flex: 1 }}>
                <Text style={s.title}>{item.name}{item.id === defaultId ? ' (default)' : ''}</Text>
                <Text style={s.sub}>{item.pattern}</Text>
              </View>
              <View style={s.actions}>
                <IconButton icon="pencil" accessibilityLabel="Edit template" onPress={() => { setEditing(item); setName(item.name); setPattern(item.pattern); }} />
                {item.id !== 'default' ? <IconButton icon="trash" accessibilityLabel="Delete template" onPress={() => { deleteFilenameTemplate(item.id); refresh(); }} /> : null}
                <Button label={item.id === defaultId ? 'Default' : 'Set default'} variant="ghost" onPress={() => { setDefaultTemplateId(item.id); refresh(); }} />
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
    hint: { ...type.body, color: c.textMuted, fontSize: type.size.sm, marginTop: 4 },
    row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { ...type.bodyStrong, color: c.text, fontSize: type.size.lg },
    sub: { ...type.body, color: c.textMuted, fontSize: type.size.sm },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  });
