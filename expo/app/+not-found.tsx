import { Link, Stack } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

/** Shown for a link that names no screen. Home is the Transfers tab. */
export default function NotFoundScreen() {
  const { colors, spacing, type } = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: type.size.xxl, marginBottom: spacing.md }}>Screen not found</Text>
        <Link href="/" asChild>
          <Pressable style={{ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md }}>
            <Text style={{ color: colors.accent, fontSize: type.size.xl }}>Go to downloads</Text>
          </Pressable>
        </Link>
      </View>
    </>
  );
}
