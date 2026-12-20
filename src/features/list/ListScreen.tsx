import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { Dish } from '@/domain/types';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import { useCatalogStore } from '@/store/catalogStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useLocationStore } from '@/store/locationStore';
import { makeStyles, radius, SCREEN_PADDING, useTheme } from '@/theme';

import { DishCard } from './DishCard';
import { DishDetailSheet } from './DishDetailSheet';

/** "Mi lista": cuadrícula de 2 columnas con los platos guardados. */
export function ListScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomClearance = useTabBarClearance();
  const saved = useFavoritesStore((s) => s.saved);
  const remove = useFavoritesStore((s) => s.remove);

  const allDishes = useCatalogStore((s) => s.dishes);
  const catalogStatus = useCatalogStore((s) => s.status);
  const loadCatalog = useCatalogStore((s) => s.loadFor);
  const latitude = useLocationStore((s) => s.latitude);
  const longitude = useLocationStore((s) => s.longitude);

  // Si se entra directo a "Mi lista" antes de cargar el catálogo, se pide con la ubicación guardada.
  useEffect(() => {
    if (catalogStatus === 'idle' && latitude != null && longitude != null) {
      void loadCatalog({ latitude, longitude });
    }
  }, [catalogStatus, latitude, longitude, loadCatalog]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const dishes = useMemo(
    () => saved.map((id) => allDishes.find((d) => d.id === id)).filter((d): d is Dish => d !== undefined),
    [saved, allDishes],
  );

  const selected = useMemo(
    () => (selectedId ? allDishes.find((d) => d.id === selectedId) : undefined),
    [selectedId, allDishes],
  );

  const handleRemove = useCallback(
    (id: string) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      remove(id);
    },
    [remove],
  );

  const loading = saved.length > 0 && dishes.length === 0 && (catalogStatus === 'loading' || catalogStatus === 'idle');

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <Text variant="display" accessibilityRole="header">
          Mi lista
        </Text>
        {dishes.length > 0 ? (
          <View style={styles.countPill} testID="list-count">
            <Text variant="caption" color={colors.ink900} style={styles.countText}>
              {dishes.length === 1 ? '1 plato' : `${dishes.length} platos`}
            </Text>
          </View>
        ) : null}
      </View>

      {dishes.length === 0 ? (
        loading ? (
          <View style={styles.empty} testID="list-loading">
            <Text variant="body" style={styles.emptyText}>
              Cargando tu lista…
            </Text>
          </View>
        ) : saved.length > 0 ? (
          <UnavailableState />
        ) : (
          <EmptyState />
        )
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottomClearance }]}
          showsVerticalScrollIndicator={false}
          testID="list-grid"
        >
          <View style={styles.grid}>
            {dishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                onPress={() => setSelectedId(dish.id)}
                onRemove={() => handleRemove(dish.id)}
              />
            ))}
          </View>
        </ScrollView>
      )}

      <DishDetailSheet
        dish={selected}
        onClose={() => setSelectedId(null)}
        onRemove={() => {
          if (selectedId) handleRemove(selectedId);
          setSelectedId(null);
        }}
      />
    </View>
  );
}

function ExploreCta() {
  return (
    <Button
      label="Descubrir platos"
      variant="brand"
      icon="bowl"
      onPress={() => router.navigate('/(tabs)/home')}
      testID="list-empty-cta"
    />
  );
}

function EmptyState() {
  const styles = useStyles();
  const { colors } = useTheme();
  const bottomClearance = useTabBarClearance();
  return (
    <View style={[styles.empty, { paddingBottom: bottomClearance }]} testID="list-empty">
      <View style={styles.emptyIcon}>
        <Icon name="heart" size={44} color={colors.primary} strokeWidth={2} />
      </View>
      <Text variant="heading" style={styles.emptyText}>
        Aún no has guardado nada
      </Text>
      <Text variant="body" style={styles.emptyText}>
        Guarda platos con el corazón y aparecerán aquí.
      </Text>
      <ExploreCta />
    </View>
  );
}

function UnavailableState() {
  const styles = useStyles();
  const { colors } = useTheme();
  const bottomClearance = useTabBarClearance();
  return (
    <View style={[styles.empty, { paddingBottom: bottomClearance }]} testID="list-unavailable">
      <View style={styles.emptyIcon}>
        <Icon name="heart" size={44} color={colors.primary} strokeWidth={2} />
      </View>
      <Text variant="heading" style={styles.emptyText}>
        Tus guardados no están cerca
      </Text>
      <Text variant="body" style={styles.emptyText}>
        Ahora mismo no hay tiendas de Glovo cercanas con esos platos. Prueba a descubrir otros.
      </Text>
      <ExploreCta />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SCREEN_PADDING,
      marginBottom: 16,
    },
    countPill: {
      backgroundColor: c.primarySoft,
      borderRadius: radius.pill,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    countText: { fontWeight: '700' },
    content: { paddingHorizontal: SCREEN_PADDING, paddingBottom: 24 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      paddingHorizontal: 32,
    },
    emptyIcon: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: c.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    emptyText: { textAlign: 'center' },
  }),
);
