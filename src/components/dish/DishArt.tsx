import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

/** Paletas apetitosas para el arte generativo (mientras no hay fotos reales). */
const PALETTES: [string, string][] = [
  ['#FF9A62', '#FF5E3A'],
  ['#FFB199', '#FF7A5C'],
  ['#FFC371', '#FF8E53'],
  ['#F6B73C', '#F08A3C'],
  ['#7BD389', '#4BA66A'],
  ['#6FB1FC', '#3D7DF0'],
  ['#B58CF0', '#7C4DFF'],
];

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export interface DishArtProps {
  emoji: string;
  /** Semilla estable (p. ej. el id del plato) para que el color no cambie entre renders. */
  seed: string;
  emojiSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Fondo de plato: degradado determinista + emoji grande + burbujas decorativas. */
export function DishArt({ emoji, seed, emojiSize = 72, style, testID }: DishArtProps) {
  const [a, b] = PALETTES[hashSeed(seed) % PALETTES.length];
  return (
    <LinearGradient colors={[a, b]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.base, style]} testID={testID}>
      <View style={[styles.bubble, { width: 96, height: 96, top: -24, right: -24 }]} />
      <View style={[styles.bubble, { width: 64, height: 64, bottom: -18, left: -18 }]} />
      <Text style={[styles.emoji, { fontSize: emojiSize }]} numberOfLines={1} adjustsFontSizeToFit>
        {emoji}
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bubble: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  emoji: {
    textAlign: 'center',
    lineHeight: undefined,
  },
});
