import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

export type WaaverIconName =
  | 'waves'
  | 'search'
  | 'feeds'
  | 'settings'
  | 'assistant'
  | 'browser'
  | 'clipboard'
  | 'link'
  | 'queue'
  | 'file'
  | 'plus'
  | 'chevron-right';

interface WaaverIconProps {
  name: WaaverIconName;
  color: string;
  selected?: boolean;
  size?: number;
}

const paths: Record<WaaverIconName, string[]> = {
  waves: [
    'M3 7.5c2.4 0 2.4-2 4.8-2s2.4 2 4.8 2 2.4-2 4.8-2 2.4 2 3.6 2',
    'M3 12c2.4 0 2.4-2 4.8-2s2.4 2 4.8 2 2.4-2 4.8-2 2.4 2 3.6 2',
    'M3 16.5c2.4 0 2.4-2 4.8-2s2.4 2 4.8 2 2.4-2 4.8-2 2.4 2 3.6 2',
  ],
  search: ['M20 20l-4.2-4.2', 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z'],
  feeds: ['M5 5h14v14H5z', 'M8 9h8', 'M8 12h8', 'M8 15h5'],
  settings: [
    'M12 3.5v2',
    'M12 18.5v2',
    'M20.5 12h-2',
    'M5.5 12h-2',
    'M18 6l-1.4 1.4',
    'M7.4 16.6 6 18',
    'M18 18l-1.4-1.4',
    'M7.4 7.4 6 6',
    'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0z',
  ],
  assistant: [
    'M12 3.5l1.8 5.2L19 10.5l-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8L12 3.5z',
    'M19 15.5l.8 2.2 2.2.8-2.2.8L19 21.5l-.8-2.2-2.2-.8 2.2-.8.8-2.2z',
  ],
  browser: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z', 'M3.5 9h17', 'M3.5 15h17', 'M12 3a14 14 0 0 1 0 18', 'M12 3a14 14 0 0 0 0 18'],
  clipboard: ['M8 5H5v16h14V5h-3', 'M9 3h6v4H9z', 'M8 11h8', 'M8 15h8'],
  link: ['M10 13.5l4-4', 'M8.5 15H7a4 4 0 0 1 0-8h4', 'M15.5 9H17a4 4 0 0 1 0 8h-4'],
  queue: ['M7 5h13v15H7z', 'M4 16V3h12', 'M10 10h7', 'M10 14h7'],
  file: ['M6 3.5h8l4 4V20H6z', 'M14 3.5V8h4', 'M9 12h6', 'M9 16h6'],
  plus: ['M12 5v14', 'M5 12h14'],
  'chevron-right': ['M9 5l7 7-7 7'],
};

export function WaaverIcon({ name, color, selected = false, size = 24 }: WaaverIconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {paths[name].map((path) => (
        <Path
          key={path}
          d={path}
          stroke={color}
          strokeWidth={selected ? 2.2 : 1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {selected && name === 'assistant' ? <Circle cx={12} cy={10.5} r={1.2} fill={color} /> : null}
    </Svg>
  );
}
