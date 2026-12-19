import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const WIDTH = 280;
const HEIGHT = 24;
const points = Array.from({ length: 141 }, (_, index) => {
  const x = (index / 140) * WIDTH;
  const y = HEIGHT / 2 + Math.sin((x / 24) * Math.PI * 2) * 4;
  return { x, y };
});
const path = `M ${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
const pathLength = points.slice(1).reduce((length, point, index) => {
  const previous = points[index];
  return length + Math.hypot(point.x - previous.x, point.y - previous.y);
}, 0);

interface Props {
  progress: number;
  foregroundColor: string;
  trackColor: string;
}

export function ExpressiveWaveProgress({ progress, foregroundColor, trackColor }: Props) {
  const amount = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const markerX = WIDTH * amount;
  return (
    <View
      style={{ height: HEIGHT, width: '100%' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
        <Path d={path} fill="none" stroke={trackColor} strokeWidth={2} opacity={0.28} strokeLinecap="round" />
        <Path
          d={path}
          fill="none"
          stroke={foregroundColor}
          strokeWidth={2.5}
          strokeDasharray={`${pathLength * amount} ${pathLength}`}
          strokeLinecap="round"
        />
        <Path d={`M ${markerX} 1 L ${markerX} ${HEIGHT - 1}`} fill="none" stroke={foregroundColor} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    </View>
  );
}
