import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DishPhoto, GlovoLogo, RestaurantLogo } from '@/components/food/FoodImages';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { getRestaurant } from '@/data/hooks';
import { DELIVERY_APPS, formatPrice } from '@/domain/catalogData';
import type { DeliveryAppId, Dish } from '@/domain/types';
import { spacing, useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

const SPRING = { damping: 22, stiffness: 220, mass: 0.9 };

export interface DeliverySheetProps {
  visible: boolean;
  /** Plato que se va a pedir (con su foto y restaurante reales). */
  dish: Dish | null;
  /** Apps de delivery que el usuario tiene seleccionadas. */
  apps: DeliveryAppId[];
  onSelectApp: (app: DeliveryAppId) => void;
  onClose: () => void;
}

/** Hoja inferior para pedir el plato en la tienda exacta del restaurante en Glovo. */
export function DeliverySheet({ visible, dish, apps, onSelectApp, onClose }: DeliverySheetProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const { height } = useWindowDimensions();
  const sheetHeight = Math.min(height * 0.72, 620);
  const progress = useSharedValue(0);
  const restaurant = dish ? getRestaurant(dish.restaurantId) : undefined;

  useEffect(() => {
    if (visible) {
      progress.set(0);
      progress.set(reduce ? withTiming(1, { duration: 200 }) : withSpring(1, SPRING));
    }
  }, [visible, progress, reduce]);

  const close = () => {
    progress.set(
      withTiming(0, { duration: reduce ? 120 : 200 }, (done) => {
        if (done) runOnJS(onClose)();
      }),
    );
  };

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.get()) * sheetHeight }] }));

  const available = DELIVERY_APPS.filter((a) => apps.includes(a.id));

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <View style={styles.sheetRoot}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.sheetBackdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            onPress={close}
          />
        </Animated.View>

        <Animated.View
          style={[styles.sheet, sheetStyle, { paddingBottom: spacing.xl + Math.max(insets.bottom, spacing.md) }]}
          testID="delivery-sheet"
        >
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={{ gap: spacing.xs }}>
              <Text variant="heading">Pedir a domicilio</Text>
              <Text variant="caption">Se abrirá la ficha exacta del plato en Glovo</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              onPress={close}
              hitSlop={12}
              style={styles.sheetClose}
            >
              <Icon name="x" size={22} color={colors.ink600} strokeWidth={2.4} />
            </Pressable>
          </View>

          {dish ? (
            <View style={styles.sheetDishRow}>
              <DishPhoto imageUrl={dish.imageUrl} style={styles.sheetDishThumb} testID="delivery-sheet-photo" />
              <View style={styles.sheetDishInfo}>
                <Text variant="bodyStrong" numberOfLines={2}>
                  {dish.name}
                </Text>
                <Text variant="bodyStrong" color={colors.primaryDeep}>
                  {formatPrice(dish.price)}
                </Text>
              </View>
            </View>
          ) : null}

          {restaurant ? (
            <View style={styles.restaurantCard} testID="delivery-sheet-restaurant">
              <View style={styles.restaurantLogoBox}>
                <RestaurantLogo logoUrl={restaurant.logoUrl} style={styles.restaurantLogo} />
              </View>
              <View style={styles.restaurantText}>
                <Text variant="bodyStrong" style={styles.restaurantName} numberOfLines={1}>
                  {restaurant.name}
                </Text>
                <Text variant="caption" numberOfLines={2}>
                  {restaurant.address}
                </Text>
              </View>
            </View>
          ) : null}

          {available.length === 0 ? (
            <View style={styles.emptySheet} testID="delivery-sheet-empty">
              <Icon name="cart" size={32} color={colors.ink300} />
              <Text variant="body" style={{ textAlign: 'center' }}>
                No tienes Glovo activado.
              </Text>
              <Text variant="caption" style={{ textAlign: 'center' }}>
                Actívalo en tu perfil para pedir este plato en su restaurante.
              </Text>
            </View>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {available.map((app) => (
                <Pressable
                  key={app.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Pedir en ${app.name}`}
                  testID={`delivery-app-${app.id}`}
                  onPress={() => {
                    onSelectApp(app.id);
                    close();
                  }}
                  style={({ pressed }) => [styles.appRow, { opacity: pressed ? 0.85 : 1 }]}
                >
                  <View style={styles.appRowIcon}>
                    <GlovoLogo style={styles.appRowLogo} testID="sheet-glovo-logo" />
                  </View>
                  <Text variant="bodyStrong" style={[styles.appRowTitle, { flex: 1 }]}>
                    Pedir en {app.name}
                  </Text>
                  <Icon name="next" size={20} color="#261713" strokeWidth={2.6} />
                </Pressable>
              ))}
            </View>
          )}

          {available.length > 0 ? (
            <Text variant="caption" style={{ textAlign: 'center' }} testID="delivery-sheet-hint">
              En Glovo pulsa «Añadir» para meterlo en tu cesta.
            </Text>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
}
