import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { DishArt } from '@/components/dish/DishArt';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { Dish } from '@/domain/types';
import { makeStyles, radius, shadows, useTheme } from '@/theme';

const ENTER_SPRING = { damping: 16, stiffness: 180, mass: 0.7 };
const EXIT_DURATION = 180;

export interface DishCardProps {
  dish: Dish;
  onPress: () => void;
  /** Se invoca justo después de animar la salida de la tarjeta. */
  onRemove: () => void;
}

/** Tarjeta de la cuadrícula de favoritos: entra con fade/scale y sale con fade/scale antes de quitarse. */
export function DishCard({ dish, onPress, onRemove }: DishCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const visible = useSharedValue(0);
  const removing = useRef(false);

  useEffect(() => {
    visible.set(withSpring(1, ENTER_SPRING));
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: visible.value,
    transform: [{ scale: 0.85 + 0.15 * visible.value }],
  }));

  const handleRemove = () => {
    if (removing.current) return;
    removing.current = true;
    visible.set(
      withTiming(0, { duration: EXIT_DURATION }, (finished) => {
        if (finished) runOnJS(onRemove)();
      }),
    );
  };

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver ${dish.name}`}
        testID={`dish-card-${dish.id}`}
        onPress={onPress}
        style={({ pressed }) => [styles.inner, pressed && styles.pressed]}
      >
        <DishArt emoji={dish.emoji} seed={dish.id} emojiSize={64} style={styles.art} />
        <View style={styles.body}>
          <Text variant="bodyStrong" numberOfLines={2} style={styles.name}>
            {dish.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Quitar ${dish.name} de mi lista`}
            testID={`dish-remove-${dish.id}`}
            hitSlop={8}
            onPress={handleRemove}
            style={styles.remove}
          >
            <Icon name="x" size={18} color={colors.ink600} strokeWidth={2.4} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: {
      width: '48%',
      backgroundColor: c.card,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: c.line,
      overflow: 'hidden',
      ...shadows.soft,
    },
    inner: { flex: 1 },
    pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
    art: { width: '100%', height: 116, borderRadius: 0 },
    body: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    name: { flex: 1, fontSize: 15 },
    remove: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: c.primaryMist,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
