import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { DishPhoto, RestaurantLogo } from '@/components/food/FoodImages';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { getRestaurant } from '@/data/hooks';
import { formatPrice } from '@/domain/catalogData';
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

/** Tarjeta de la cuadrícula de favoritos: foto real, restaurante, plato y precio. */
export function DishCard({ dish, onPress, onRemove }: DishCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const visible = useSharedValue(0);
  const removing = useRef(false);
  const restaurant = getRestaurant(dish.restaurantId);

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
        <DishPhoto imageUrl={dish.imageUrl} style={styles.art} testID={`dish-photo-${dish.id}`} />
        <View style={styles.body}>
          <View style={styles.restaurantRow}>
            <RestaurantLogo logoUrl={restaurant?.logoUrl} style={styles.logo} />
            <Text variant="caption" numberOfLines={1} style={styles.restaurantName}>
              {restaurant?.name ?? dish.restaurantId}
            </Text>
          </View>
          <Text variant="bodyStrong" numberOfLines={2} style={styles.name}>
            {dish.name}
          </Text>
          <Text variant="bodyStrong" color={colors.primaryDeep} style={styles.price}>
            {formatPrice(dish.price)}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Quitar ${dish.name} de mi lista`}
        testID={`dish-remove-${dish.id}`}
        hitSlop={8}
        onPress={handleRemove}
        style={styles.remove}
      >
        <Icon name="x" size={16} color={colors.ink900} strokeWidth={2.6} />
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
      borderWidth: 1,
      borderColor: c.line,
      overflow: 'hidden',
      ...shadows.soft,
      shadowOpacity: 0.08,
    },
    inner: { flex: 1 },
    pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
    art: { width: '100%', height: 112, backgroundColor: c.primarySoft },
    body: { paddingHorizontal: 12, paddingVertical: 10, gap: 4 },
    restaurantRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    logo: { width: 18, height: 18, borderRadius: 9 },
    restaurantName: { flex: 1, fontSize: 11 },
    name: { fontSize: 15, lineHeight: 19, minHeight: 38 },
    price: { fontSize: 15 },
    remove: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: 'rgba(255,255,255,0.94)',
      alignItems: 'center',
      justifyContent: 'center',
      ...shadows.soft,
      shadowOpacity: 0.1,
    },
  }),
);
