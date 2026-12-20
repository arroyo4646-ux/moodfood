import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { DishPhoto, GlovoLogo, RestaurantLogo } from '@/components/food/FoodImages';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { getRestaurant } from '@/data/hooks';
import { BUDGETS, formatPrice } from '@/domain/catalogData';
import { formatDistance } from '@/domain/geo';
import type { Recommendation } from '@/domain/types';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

const SPRING = { damping: 18, stiffness: 180, mass: 0.9 };

export interface ResultCardProps {
  recommendation: Recommendation;
  /** true si el plato ya está guardado (corazón relleno). */
  saved: boolean;
  /** Distancia en km desde el usuario (null = sin ubicación). */
  distanceKm?: number | null;
  onOrder: () => void;
  onReroll: () => void;
  onToggleSave: () => void;
}

function InfoChip({ icon, label }: { icon: IconName; label: string }) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.infoChip} accessible accessibilityLabel={label}>
      <Icon name={icon} size={15} color={colors.primaryDeep} strokeWidth={2.2} />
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
  selected,
  testID,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  selected?: boolean;
  testID?: string;
}) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  const fg = selected ? colors.primary : colors.ink900;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryBtn,
        selected && styles.secondaryBtnSelected,
        { opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Icon name={icon} size={20} color={fg} strokeWidth={2.4} fill={selected ? colors.primary : 'none'} />
      <Text variant="bodyStrong" style={{ fontSize: 15 }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Tarjeta de resultado: foto real del plato, restaurante concreto, precio y CTA a Glovo. */
export function ResultCard({ recommendation, saved, distanceKm, onOrder, onReroll, onToggleSave }: ResultCardProps) {
  const styles = useHomeStyles();
  const reduce = useReducedMotion();
  const enter = useSharedValue(0);
  const { dish, reason } = recommendation;
  const restaurant = getRestaurant(dish.restaurantId);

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
  const dietTags = [
    dish.vegan ? 'Vegano' : dish.vegetarian ? 'Vegetariano' : null,
    dish.glutenFree ? 'Sin gluten' : null,
    dish.lactoseFree ? 'Sin lactosa' : null,
  ].filter((t): t is string => t !== null);

  return (
    <Animated.View style={[styles.cardShadow, cardStyle]} testID="result-card">
      <View style={styles.cardClip}>
        <View style={styles.photoWrap}>
          <DishPhoto
            imageUrl={dish.imageUrl}
            style={styles.photo}
            testID="result-art"
            accessibilityLabel={`Foto de ${dish.name}`}
          />
        </View>
        <View style={styles.cardBody}>
          <View style={styles.restaurantRow} testID="result-restaurant">
            <View style={styles.restaurantLogoBox}>
              <RestaurantLogo logoUrl={restaurant?.logoUrl} style={styles.restaurantLogo} />
            </View>
            <View style={styles.restaurantText}>
              <Text variant="bodyStrong" style={styles.restaurantName} numberOfLines={1}>
                {restaurant?.name ?? dish.restaurantId}
              </Text>
              <Text variant="caption" numberOfLines={1}>
                {restaurant?.address ?? 'Cerca de ti'}
              </Text>
            </View>
          </View>

          <View style={styles.titleRow}>
            <Text variant="title" style={styles.dishTitle} accessibilityRole="header">
              {dish.name}
            </Text>
            <Text style={styles.price} testID="result-price">
              {formatPrice(dish.price)}
            </Text>
          </View>

          <Text variant="body" style={styles.reason}>
            {reason}
          </Text>

          <View style={styles.infoChips}>
            <InfoChip icon="wallet" label={budgetMeta ? budgetMeta.label : dish.budget} />
            {distanceKm != null ? <InfoChip icon="pin" label={`A ${formatDistance(distanceKm)}`} /> : null}
            {typeof restaurant?.open === 'boolean' ? (
              <InfoChip icon="clock" label={restaurant.open ? 'Abierto ahora' : 'Cerrado ahora'} />
            ) : null}
            {dietTags.map((tag) => (
              <View key={tag} style={styles.tagChip} accessible accessibilityLabel={tag}>
                <Text variant="caption">{tag}</Text>
              </View>
            ))}
            {dish.keywords.slice(0, 2).map((k) => (
              <View key={k} style={styles.tagChip} accessible accessibilityLabel={k}>
                <Text variant="caption">{k}</Text>
              </View>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pedir en Glovo"
            testID="order-button"
            onPress={onOrder}
            style={({ pressed }) => [styles.glovoBtn, pressed && styles.glovoBtnPressed]}
          >
            <GlovoLogo style={styles.glovoBtnLogo} testID="order-glovo-logo" />
            <Text variant="bodyStrong" style={styles.glovoBtnText}>
              Pedir en Glovo
            </Text>
            <Icon name="next" size={20} color="#261713" strokeWidth={2.6} />
          </Pressable>

          <View style={styles.actionRow}>
            <SecondaryButton icon="shuffle" label="Otra" onPress={onReroll} testID="reroll-button" />
            <SecondaryButton
              icon="heart"
              label="Guardar"
              onPress={onToggleSave}
              selected={saved}
              testID="save-button"
            />
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
