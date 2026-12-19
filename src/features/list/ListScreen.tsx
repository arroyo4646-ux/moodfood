import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { getDish } from '@/data/hooks';
import type { Dish } from '@/domain/types';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import { useFavoritesStore } from '@/store/favoritesStore';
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

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const dishes = useMemo(
    () => saved.map((id) => getDish(id)).filter((d): d is Dish => d !== undefined),
    [saved],
  );

  const selected = useMemo(() => (selectedId ? getDish(selectedId) : undefined), [selectedId]);

  const handleRemove = useCallback(
    (id: string) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      remove(id);
    },
    [remove],
  );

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
        <EmptyState />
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
      <Button
        label="Descubrir platos"
        variant="brand"
        icon="bowl"
        onPress={() => router.navigate('/(tabs)/home')}
        testID="list-empty-cta"
      />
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
