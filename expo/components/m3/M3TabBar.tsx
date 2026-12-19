/**
 * Material 3 Expressive Navigation Bar Component
 * 
 * Provides M3-styled tab navigation while preserving existing route behavior
 * This component is designed to work alongside the existing tab infrastructure
 */

import React, { useRef, useEffect } from 'react';
import { View, Pressable, Text, StyleSheet, Animated } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';
import { M3Touch } from '../../constants/layoutM3';
import { getMotionPattern } from '../../constants/motionM3';

interface M3TabBarItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  badge?: number | string;
  focused: boolean;
  onPress: () => void;
}

interface M3TabBarProps {
  items: M3TabBarItem[];
}

export function M3TabBar({ items }: M3TabBarProps) {
  const { colors, typography, getShapeStyle, reducedMotion: reduceMotion } = useThemeM3();
  
  const shapeStyle = getShapeStyle('navigationDock');
  
  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {items.map((item) => (
        <M3TabBarItem
          key={item.id}
          item={item}
          colors={colors}
          typography={typography}
          shapeStyle={shapeStyle}
          reduceMotion={reduceMotion}
        />
      ))}
    </View>
  );
}

interface M3TabBarItemProps {
  item: M3TabBarItem;
  colors: any;
  typography: any;
  shapeStyle: any;
  reduceMotion: boolean;
}

function M3TabBarItem({ item, colors, typography, shapeStyle, reduceMotion }: M3TabBarItemProps) {
  const focus = useRef(new Animated.Value(item.focused ? 1 : 0)).current;
  
  useEffect(() => {
    const pattern = getMotionPattern('stateChange', reduceMotion);
    Animated.timing(focus, {
      toValue: item.focused ? 1 : 0,
      duration: pattern.duration,
      useNativeDriver: true,
    }).start();
  }, [item.focused, reduceMotion, focus]);
  
  const activeColor = colors.primary;
  const inactiveColor = colors.onSurfaceVariant;
  
  return (
    <Pressable
      onPress={item.onPress}
      style={({ pressed }) => [
        styles.item,
        pressed && { opacity: 0.7 },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: item.focused }}
      accessibilityLabel={item.title}
    >
      <Animated.View style={styles.iconContainer}>
        <Animated.View style={{ opacity: Animated.add(0.3, Animated.multiply(focus, 0.7)) }}>
          {item.icon}
        </Animated.View>
        {item.badge && (
          <View style={[styles.badge, { backgroundColor: colors.error }]}>
            <Text style={[styles.badgeText, { color: colors.onError }]}>
              {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
            </Text>
          </View>
        )}
      </Animated.View>
      <Animated.Text
        style={[
          styles.label,
          { color: inactiveColor },
          { opacity: Animated.add(0.6, Animated.multiply(focus, 0.4)) },
        ]}
        numberOfLines={1}
      >
        {item.title}
      </Animated.Text>
      {item.focused && (
        <Animated.View
          style={[
            styles.indicator,
            { backgroundColor: activeColor },
            { transform: [{ scaleX: focus }] },
          ]}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 80,
    paddingBottom: 16,
    paddingHorizontal: 8,
    borderTopWidth: 1,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: M3Touch.min,
    paddingVertical: 8,
    position: 'relative',
  },
  iconContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10, // design-exception: badge digit in a fixed 16 px badge
    lineHeight: 12,
  },
  label: {
    fontSize: 12, // design-exception: tab label matches the 64 dp navigation bar spec
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: 32,
    borderRadius: 16,
    opacity: 0.12,
  },
});
