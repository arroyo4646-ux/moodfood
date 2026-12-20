import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DishPhoto, GlovoLogo, RestaurantLogo } from '@/components/food/FoodImages';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { getRestaurant } from '@/data/hooks';
import { BUDGETS, formatPrice } from '@/domain/catalogData';
import type { Dish } from '@/domain/types';
import { openRestaurantOnGlovo } from '@/features/links/openDelivery';
import { makeStyles, radius, SCREEN_PADDING, useTheme } from '@/theme';

export interface DishDetailSheetProps {
  dish: Dish | undefined;
  onClose: () => void;
  onRemove: () => void;
}

/** Detalle del plato en un bottom sheet: foto real, restaurante, precio y pedido en Glovo. */
export function DishDetailSheet({ dish, onClose, onRemove }: DishDetailSheetProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const budget = dish ? BUDGETS.find((b) => b.id === dish.budget) : undefined;
  const restaurant = dish ? getRestaurant(dish.restaurantId) : undefined;
  const dietTags = dish
    ? [
        dish.vegan ? 'Vegano' : dish.vegetarian ? 'Vegetariano' : null,
        dish.glutenFree ? 'Sin gluten' : null,
        dish.lactoseFree ? 'Sin lactosa' : null,
      ].filter((t): t is string => t !== null)
    : [];

  return (
    <Modal visible={!!dish} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          onPress={onClose}
        />
        {dish ? (
          <View
            style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}
            testID="dish-detail-sheet"
            accessibilityViewIsModal
          >
            <View style={styles.handle} />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
              <DishPhoto
                imageUrl={dish.imageUrl}
                style={styles.hero}
                testID="dish-detail-photo"
                accessibilityLabel={`Foto de ${dish.name}`}
              />
              {restaurant ? (
                <View style={styles.restaurantRow} testID="dish-detail-restaurant">
                  <View style={styles.logoBox}>
                    <RestaurantLogo logoUrl={restaurant.logoUrl} style={styles.logo} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {restaurant.name}
                    </Text>
                    <Text variant="caption" numberOfLines={1}>
                      {restaurant.address}
                    </Text>
                  </View>
                </View>
              ) : null}
              <View style={styles.titleRow}>
                <Text variant="title" style={styles.title} accessibilityRole="header">
                  {dish.name}
                </Text>
                <Text style={styles.price}>{formatPrice(dish.price)}</Text>
              </View>
              {dish.description ? (
                <Text variant="body" style={styles.description}>
                  {dish.description}
                </Text>
              ) : null}
              <View style={styles.metaRow}>
                <View style={styles.meta}>
                  <Icon name="wallet" size={16} color={colors.primaryDeep} strokeWidth={2.2} />
                  <Text variant="caption" color={colors.ink900} style={styles.metaText}>
                    {budget ? budget.label : dish.budget}
                  </Text>
                </View>
                {dietTags.map((tag) => (
                  <View key={tag} style={styles.meta}>
                    <Text variant="caption" color={colors.ink900} style={styles.metaText}>
                      {tag}
                    </Text>
                  </View>
                ))}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Pedir en Glovo"
                testID="dish-detail-order"
                onPress={() => {
                  void openRestaurantOnGlovo(dish.restaurantId);
                }}
                style={({ pressed }) => [styles.orderBtn, { opacity: pressed ? 0.88 : 1 }]}
              >
                <GlovoLogo style={styles.orderLogo} testID="detail-glovo-logo" />
                <Text variant="bodyStrong" style={styles.orderText}>
                  Pedir en Glovo
                </Text>
                <Icon name="next" size={20} color="#261713" strokeWidth={2.6} />
              </Pressable>
              <Button
                label="Quitar de mi lista"
                variant="outline"
                icon="trash"
                onPress={onRemove}
                testID="dish-detail-remove"
              />
              <Button label="Cerrar" variant="ink" onPress={onClose} />
            </ScrollView>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    overlay: { flex: 1, justifyContent: 'flex-end' },
    backdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(20, 8, 6, 0.5)',
    },
    sheet: {
      maxHeight: '92%',
      backgroundColor: c.card,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      paddingHorizontal: SCREEN_PADDING,
      paddingTop: 10,
    },
    handle: {
      alignSelf: 'center',
      width: 40,
      height: 5,
      borderRadius: 3,
      backgroundColor: c.ink300,
      marginBottom: 10,
    },
    content: { gap: 12, paddingBottom: 4 },
    hero: { width: '100%', height: 180, borderRadius: radius.md, backgroundColor: c.primarySoft },
    restaurantRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoBox: {
      width: 40,
      height: 40,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.white,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    logo: { width: 32, height: 32 },
    titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
    title: { flex: 1 },
    price: { fontSize: 22, lineHeight: 28, fontWeight: '700', color: c.ink900 },
    description: { color: c.ink600 },
    metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 2 },
    meta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      height: 32,
      borderRadius: radius.pill,
      backgroundColor: c.primaryMist,
    },
    metaText: { fontWeight: '600' },
    orderBtn: {
      minHeight: 56,
      borderRadius: radius.pill,
      backgroundColor: '#FFC244',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingHorizontal: 24,
    },
    orderLogo: { width: 64, height: 22 },
    orderText: { color: '#261713', fontSize: 16 },
  }),
);
