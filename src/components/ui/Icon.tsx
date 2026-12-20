import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

export type IconName =
  | 'check'
  | 'back'
  | 'next'
  | 'up'
  | 'down'
  | 'chevronUp'
  | 'x'
  | 'heart'
  | 'undo'
  | 'star'
  | 'filter'
  | 'list'
  | 'profile'
  | 'globe'
  | 'sun'
  | 'moon'
  | 'plus'
  | 'trash'
  | 'edit'
  | 'shuffle'
  | 'refresh'
  | 'more'
  | 'sparkle'
  | 'bowl'
  | 'cart'
  | 'clock'
  | 'wallet'
  | 'flame'
  | 'utensils'
  | 'coffee'
  | 'leaf'
  | 'wheat'
  | 'milk'
  | 'batteryLow'
  | 'smile'
  | 'wind'
  | 'compass'
  | 'cloudRain'
  | 'pin';

/** Iconos de trazo 24x24. */
const glyphs: Record<IconName, (c: string) => React.ReactNode> = {
  check: (c) => <Path d="M5 12.5l4.5 4.5L19 7.5" stroke={c} />,
  back: (c) => <Path d="M14 6l-6 6 6 6" stroke={c} />,
  next: (c) => <Path d="M10 6l6 6-6 6" stroke={c} />,
  up: (c) => <Path d="M6 13l6-6 6 6M6 19l6-6 6 6" stroke={c} />,
  down: (c) => <Path d="M6 10l6 6 6-6" stroke={c} />,
  chevronUp: (c) => <Path d="M6 14l6-6 6 6" stroke={c} />,
  x: (c) => <Path d="M6 6l12 12M18 6L6 18" stroke={c} />,
  heart: (c) => <Path d="M12 20.5S4 15.8 4 9.8A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8 2.2c0 6-8 10.7-8 10.7z" stroke={c} />,
  undo: (c) => (
    <>
      <Path d="M9 6L4 11l5 5" stroke={c} />
      <Path d="M4 11h9a6 6 0 0 1 0 8h-3" stroke={c} />
    </>
  ),
  star: (c) => <Path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8l6-.8z" stroke={c} />,
  filter: (c) => <Path d="M4 7h16M7 12h10M10 17h4" stroke={c} />,
  list: (c) => <Path d="M7 4h10a1.5 1.5 0 0 1 1.5 1.5V21L12 17l-6.5 4V5.5A1.5 1.5 0 0 1 7 4z" stroke={c} />,
  profile: (c) => (
    <>
      <Circle cx="12" cy="8" r="4" stroke={c} />
      <Path d="M4.5 21c1-4 4-6 7.5-6s6.5 2 7.5 6" stroke={c} />
    </>
  ),
  globe: (c) => (
    <>
      <Circle cx="12" cy="12" r="9" stroke={c} />
      <Path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" stroke={c} />
    </>
  ),
  sun: (c) => (
    <>
      <Circle cx="12" cy="12" r="4" stroke={c} />
      <Path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" stroke={c} />
    </>
  ),
  moon: (c) => <Path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" stroke={c} />,
  plus: (c) => <Path d="M12 5v14M5 12h14" stroke={c} />,
  trash: (c) => <Path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" stroke={c} />,
  edit: (c) => <Path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" stroke={c} />,
  shuffle: (c) => <Path d="M16 4h4v4M4 20L20 4M20 16v4h-4M15 15l5 5M4 4l5 5" stroke={c} />,
  refresh: (c) => <Path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5" stroke={c} />,
  more: (c) => (
    <>
      <Circle cx="5" cy="12" r="1.3" stroke={c} />
      <Circle cx="12" cy="12" r="1.3" stroke={c} />
      <Circle cx="19" cy="12" r="1.3" stroke={c} />
    </>
  ),
  sparkle: (c) => <Path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" stroke={c} />,
  bowl: (c) => (
    <>
      <Path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z" stroke={c} />
      <Path d="M8 5.5c-.9.8-.9 1.8 0 2.6M12 4.5c-.9.8-.9 1.8 0 2.6M16 5.5c-.9.8-.9 1.8 0 2.6" stroke={c} />
    </>
  ),
  cart: (c) => (
    <>
      <Path d="M3 4h2l2.2 11.5a1.5 1.5 0 0 0 1.5 1.2h7.6a1.5 1.5 0 0 0 1.5-1.2L19 8H6" stroke={c} />
      <Circle cx="9" cy="20" r="1.4" stroke={c} />
      <Circle cx="16" cy="20" r="1.4" stroke={c} />
    </>
  ),
  clock: (c) => (
    <>
      <Circle cx="12" cy="12" r="8.5" stroke={c} />
      <Path d="M12 7.5V12l3 2" stroke={c} />
    </>
  ),
  wallet: (c) => (
    <>
      <Path d="M3 7a2 2 0 0 1 2-2h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V7z" stroke={c} />
      <Path d="M15 12h5" stroke={c} />
    </>
  ),
  flame: (c) => (
    <Path d="M12 3c3.2 4.2 5.2 6.4 5.2 9.6a5.2 5.2 0 0 1-10.4 0c0-1.6.6-3 1.4-4.2-.2 1.4.4 2.3 1.6 2.6C9.3 8.6 10.8 6 12 3z" stroke={c} />
  ),
  utensils: (c) => (
    <>
      <Path d="M7 3v6a2 2 0 0 0 4 0V3M9 3v18" stroke={c} />
      <Path d="M16 3c-1.4 1.1-2 2.6-2 4.3 0 1.4.5 2.2 1.6 2.7V21" stroke={c} />
    </>
  ),
  coffee: (c) => (
    <>
      <Path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z" stroke={c} />
      <Path d="M17 9.5h1.5a2.5 2.5 0 0 1 0 5H17M7 3.5c-.7.8-.7 1.7 0 2.5M11 3.5c-.7.8-.7 1.7 0 2.5" stroke={c} />
    </>
  ),
  leaf: (c) => (
    <>
      <Path d="M5 19C4.5 11 10 5 20 4c.5 9-5 15-13 15H5z" stroke={c} />
      <Path d="M5 19c3-5.5 6.5-9 11-11.5" stroke={c} />
    </>
  ),
  wheat: (c) => (
    <>
      <Path d="M12 21V4M12 7c-2 0-3.5-1.5-3.5-3.5C10.5 3.5 12 5 12 7zM12 7c2 0 3.5-1.5 3.5-3.5C13.5 3.5 12 5 12 7zM12 12c-2 0-3.5-1.5-3.5-3.5C10.5 8.5 12 10 12 12zM12 12c2 0 3.5-1.5 3.5-3.5C13.5 8.5 12 10 12 12zM12 17c-2 0-3.5-1.5-3.5-3.5C10.5 13.5 12 15 12 17zM12 17c2 0 3.5-1.5 3.5-3.5C13.5 13.5 12 15 12 17z" stroke={c} />
    </>
  ),
  milk: (c) => (
    <>
      <Path d="M7 3h7l3 4.5V21H7V3z" stroke={c} />
      <Path d="M14 3v4.5h3M7 10h10M7 17h10" stroke={c} />
    </>
  ),
  batteryLow: (c) => (
    <>
      <Path d="M3 8h16v8H3zM21 10.5v3" stroke={c} />
      <Path d="M6 11v2" stroke={c} />
    </>
  ),
  smile: (c) => (
    <>
      <Circle cx="12" cy="12" r="9" stroke={c} />
      <Path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" stroke={c} />
    </>
  ),
  wind: (c) => (
    <Path d="M3 8h10a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h7a2 2 0 1 1-2 2" stroke={c} />
  ),
  compass: (c) => (
    <>
      <Circle cx="12" cy="12" r="9" stroke={c} />
      <Path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" stroke={c} />
    </>
  ),
  cloudRain: (c) => (
    <>
      <Path d="M7 16a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.5a3.5 3.5 0 0 1 1.5 6.8" stroke={c} />
      <Path d="M8 19l-1 2M12 19l-1 2M16 19l-1 2" stroke={c} />
    </>
  ),
  pin: (c) => (
    <>
      <Path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" stroke={c} />
      <Circle cx="12" cy="10" r="2.5" stroke={c} />
    </>
  ),
};

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Relleno (p. ej. corazón lleno). */
  fill?: string;
}

export function Icon({ name, size = 24, color, strokeWidth = 2, fill = 'none' }: IconProps) {
  const theme = useTheme();
  color = color ?? theme.colors.ink900;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {glyphs[name](color)}
    </Svg>
  );
}
