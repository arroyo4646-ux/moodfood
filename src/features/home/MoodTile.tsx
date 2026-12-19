import { Pressable, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

export interface MoodTileProps {
  label: string;
  icon: IconName;
  selected: boolean;
  onPress: () => void;
}

/** Celda del grid de ánimos: icono de línea + etiqueta (sin emojis). */
export function MoodTile({ label, icon, selected, onPress }: MoodTileProps) {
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
      <View style={[styles.moodIconWrap, selected && styles.moodIconWrapSelected]}>
        <Icon name={icon} size={22} color={selected ? colors.primaryDeep : colors.ink600} strokeWidth={2.2} />
      </View>
      <Text variant="bodyStrong" color={colors.ink900} style={{ fontSize: 15 }} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
