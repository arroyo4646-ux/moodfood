import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';

import { DishPhoto, GlovoLogo, RestaurantLogo } from '@/components/food/FoodImages';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { getRestaurant } from '@/data/hooks';
import { BUDGETS, formatPrice } from '@/domain/catalogData';
import { formatDistance } from '@/domain/geo';
import type { Recommendation } from '@/domain/types';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

export interface HandCardProps {
  recommendation: Recommendation;
  /** Distancia real del local a la ubicación del usuario (null = sin ubicación). */
  distanceKm?: number | null;
  /** Ancho fijo que marca el carrusel. */
  width: number;
  onOrder: (dishId: string) => void;
}

/** Carta de la mano: foto real, local concreto, precio, razón y pedido directo a Glovo. */
export function HandCard({ recommendation, distanceKm, width, onOrder }: HandCardProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  const { dish, reason } = recommendation;
  const restaurant = getRestaurant(dish.restaurantId);
  const budget = BUDGETS.find((b) => b.id === dish.budget);
  const dietTags = [
    dish.vegan ? 'Vegano' : dish.vegetarian ? 'Vegetariano' : null,
    dish.glutenFree ? 'Sin gluten' : null,
    dish.lactoseFree ? 'Sin lactosa' : null,
  ].filter((t): t is string => t !== null);
  const open = restaurant?.open;
  const distance = distanceKm ?? dish.distanceKm ?? null;

  return (
    <View style={[styles.handCard, { width }]} testID={`hand-card-${dish.id}`}>
      <View style={styles.handClip}>
        <View style={styles.photoWrap}>
          <DishPhoto
            imageUrl={dish.imageUrl}
            style={styles.photo}
            testID={`hand-photo-${dish.id}`}
            accessibilityLabel={`Foto de ${dish.name}`}
          />
          <LinearGradient
            colors={['transparent', 'rgba(20,8,6,0.82)']}
            locations={[0.35, 1]}
            style={styles.photoShade}
            pointerEvents="none"
          />
          <View style={styles.photoTop}>
            <View style={styles.pickBadge}>
              <Icon name="sparkle" size={13} color={colors.primaryDeep} strokeWidth={2.4} />
              <Text variant="caption" color={colors.ink900} style={styles.pickText}>
                Para ti
              </Text>
            </View>
          </View>
          <View
            style={styles.photoBottom}
            testID={`hand-restaurant-${dish.id}`}
            accessible
            accessibilityLabel={`${restaurant?.name ?? 'Restaurante'}, ${
              open === false ? 'cerrado ahora' : 'abierto ahora'
            }${distance != null ? `, a ${formatDistance(distance)}` : ''}`}
          >
            <View style={styles.restaurantLogoBox}>
              <RestaurantLogo logoUrl={restaurant?.logoUrl} style={styles.restaurantLogo} />
            </View>
            <View style={styles.restaurantText}>
              <Text variant="bodyStrong" color={colors.white} style={styles.restaurantName} numberOfLines={1}>
                {restaurant?.name ?? dish.restaurantId}
              </Text>
              <View style={styles.photoMeta}>
                <View
                  style={[
                    styles.photoMetaDot,
                    { backgroundColor: open === false ? '#FBBF24' : '#4ADE80' },
                  ]}
                />
                <Text variant="caption" color="rgba(255,255,255,0.92)" style={styles.photoMetaText}>
                  {open === false ? 'Cerrado ahora' : 'Abierto ahora'}
                  {distance != null ? ` · ${formatDistance(distance)}` : ''}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.handBody}>
          <View style={styles.titleRow}>
            <Text variant="title" style={styles.dishTitle} accessibilityRole="header" numberOfLines={2}>
              {dish.name}
            </Text>
            <Text style={styles.price} testID={`hand-price-${dish.id}`}>
              {formatPrice(dish.price)}
            </Text>
          </View>

          <View style={styles.reasonBox}>
            <Icon name="sparkle" size={15} color={colors.primaryDeep} strokeWidth={2.2} />
            <Text variant="caption" color={colors.ink900} style={styles.reasonText}>
              {reason}
            </Text>
          </View>

          <View style={styles.chipsRow}>
            <View style={styles.infoChip} accessible accessibilityLabel={budget?.label ?? dish.budget}>
              <Icon name="wallet" size={14} color={colors.primaryDeep} strokeWidth={2.2} />
              <Text variant="caption" color={colors.primaryDeep}>
                {budget?.label ?? dish.budget}
              </Text>
            </View>
            {dietTags.slice(0, 2).map((tag) => (
              <View key={tag} style={styles.tagChip} accessible accessibilityLabel={tag}>
                <Text variant="caption">{tag}</Text>
              </View>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Pedir ${dish.name} en Glovo`}
            testID={`hand-order-${dish.id}`}
            onPress={() => onOrder(dish.id)}
            style={({ pressed }) => [styles.glovoBtn, pressed && styles.glovoBtnPressed]}
          >
            <GlovoLogo style={styles.glovoBtnLogo} />
            <Text variant="bodyStrong" style={styles.glovoBtnText}>
              Pedir en Glovo
            </Text>
            <Icon name="next" size={19} color="#261713" strokeWidth={2.6} />
          </Pressable>
          <Text variant="caption" style={styles.orderHint}>
            Se abre la ficha exacta. Pulsa «Añadir» en Glovo.
          </Text>
        </View>
      </View>
    </View>
  );
}
