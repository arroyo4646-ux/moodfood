import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { DishArt } from '@/components/dish/DishArt';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { BUDGETS } from '@/domain/catalogData';
import type { Recommendation } from '@/domain/types';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

const SPRING = { damping: 18, stiffness: 180, mass: 0.9 };

export interface ResultCardProps {
  recommendation: Recommendation;
  /** true si el plato ya está guardado (corazón relleno). */
  saved: boolean;
  onOrder: () => void;
  onReroll: () => void;
  onToggleSave: () => void;
}

function InfoChip({ icon, label }: { icon: IconName; label: string }) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.infoChip} accessible accessibilityLabel={label}>
      <Icon name={icon} size={16} color={colors.primaryDeep} strokeWidth={2.2} />
      <Text variant="caption" color={colors.primaryDeep}>
        {label}
      </Text>
    </View>
  );
}

function SecondaryButton({
  icon,
  label,
  onPress,
  filled,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  filled?: boolean;
}) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  const fg = filled ? colors.primary : colors.ink900;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!filled }}
      onPress={onPress}
      style={({ pressed }) => [styles.secondaryBtn, { opacity: pressed ? 0.85 : 1 }]}
    >
      <Icon name={icon} size={22} color={fg} strokeWidth={2.4} fill={filled ? colors.primary : 'none'} />
      <Text variant="bodyStrong">{label}</Text>
    </Pressable>
  );
}

/** Tarjeta de resultado: arte del plato, nombre, motivo, info y acciones. */
export function ResultCard({ recommendation, saved, onOrder, onReroll, onToggleSave }: ResultCardProps) {
  const styles = useHomeStyles();
  const reduce = useReducedMotion();
  const enter = useSharedValue(0);
  const { dish, reason } = recommendation;

  // Entra con fade + scale + spring al montar y vuelve a saltar en cada "Otra".
  useEffect(() => {
    enter.set(0);
    enter.set(reduce ? withTiming(1, { duration: 180 }) : withSpring(1, SPRING));
  }, [dish.id, enter, reduce]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: enter.get(),
    transform: [{ translateY: (1 - enter.get()) * 20 }, { scale: 0.94 + 0.06 * enter.get() }],
  }));

  const budgetMeta = BUDGETS.find((b) => b.id === dish.budget);

  return (
    <Animated.View style={[styles.cardShadow, cardStyle]} testID="result-card">
      <View style={styles.cardClip}>
        <DishArt emoji={dish.emoji} seed={dish.id} emojiSize={112} style={styles.art} testID="result-art" />
        <View style={styles.cardBody}>
          <Text variant="title">{dish.name}</Text>
          <Text variant="body">{reason}</Text>

          <View style={styles.infoChips}>
            <InfoChip icon="clock" label={`${dish.minutes} min`} />
            <InfoChip icon="wallet" label={budgetMeta ? budgetMeta.symbol : dish.budget} />
            {dish.keywords.map((k) => (
              <View key={k} style={styles.tagChip} accessible accessibilityLabel={k}>
                <Text variant="caption">{k}</Text>
              </View>
            ))}
          </View>

          <Button label="Pedir" variant="brand" icon="cart" onPress={onOrder} testID="order-button" />
          <View style={styles.actionRow}>
            <SecondaryButton icon="shuffle" label="Otra" onPress={onReroll} />
            <SecondaryButton icon="heart" label="Guardar" onPress={onToggleSave} filled={saved} />
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
