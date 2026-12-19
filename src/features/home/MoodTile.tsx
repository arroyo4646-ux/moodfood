import { Pressable, Text as RNText } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

export interface MoodTileProps {
  label: string;
  emoji: string;
  selected: boolean;
  onPress: () => void;
}

/** Celda del grid de ánimos: emoji grande + etiqueta. */
export function MoodTile({ label, emoji, selected, onPress }: MoodTileProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.moodTile, selected && styles.moodTileSelected]}
    >
      <RNText style={styles.moodEmoji}>{emoji}</RNText>
      <Text variant="caption" color={selected ? colors.ink900 : colors.ink600}>
        {label}
      </Text>
    </Pressable>
  );
}
