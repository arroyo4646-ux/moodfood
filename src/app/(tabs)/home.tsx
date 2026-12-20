import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { getRestaurant, useRecommendation } from '@/data/hooks';
import { distanceToStore } from '@/domain/geo';
import type { BudgetId, DeliveryAppId, MatchInput, MealType, MoodId, Recommendation } from '@/domain/types';
import { fetchCatalogAvailability, type StoreAvailability } from '@/features/glovo/client';
import { currentCoords, useCurrentLocation } from '@/features/location/useLocation';
import { openRestaurantOnGlovo } from '@/features/links/openDelivery';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import { useFavoritesStore } from '@/store/favoritesStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { spacing, useTheme } from '@/theme';

import { CheckInForm } from '@/features/home/CheckInForm';
import { DeliverySheet } from '@/features/home/DeliverySheet';
import { haptic } from '@/features/home/haptics';
import { ResultCard } from '@/features/home/ResultCard';
import { useHomeStyles } from '@/features/home/useStyles';

const EMPTY_EXCLUDE: string[] = [];
const RECENT_WINDOW = 4;

export default function HomeScreen() {
  const { colors } = useTheme();
  const styles = useHomeStyles();
  const insets = useSafeAreaInsets();
  const bottomClearance = useTabBarClearance();

  const [phase, setPhase] = useState<'checkin' | 'result'>('checkin');
  const [mealType, setMealType] = useState<MealType>('comida');
  const [mood, setMood] = useState<MoodId>('feliz');
  const [budget, setBudget] = useState<BudgetId>(() => usePreferencesStore.getState().budget);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [shown, setShown] = useState<Recommendation | null>(null);
  const [recentRestaurants, setRecentRestaurants] = useState<string[]>([]);
  const [availability, setAvailability] = useState<Map<string, StoreAvailability | null> | null>(null);

  const location = useCurrentLocation();
  const locationCoords = currentCoords(location);

  const diets = usePreferencesStore((s) => s.diets);
  const deliveryApps = usePreferencesStore((s) => s.deliveryApps);
  const saved = useFavoritesStore((s) => s.saved);
  const toggleFavorite = useFavoritesStore((s) => s.toggle);

  // Refresca el estado abierto/reparte de las tiendas (cacheado 5 min) una vez por montaje.
  useEffect(() => {
    let alive = true;
    void fetchCatalogAvailability().then((m) => {
      if (alive) setAvailability(m);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Pide la ubicación automáticamente la primera vez (sin obligar a tocar el chip).
  const locationResolve = location.resolve;
  useEffect(() => {
    if (location.status === 'idle') locationResolve();
  }, [location.status, locationResolve]);

  const input = useMemo<MatchInput>(() => ({ mealType, mood, budget, diets }), [mealType, mood, budget, diets]);
  // "Otra" nunca repite el plato que se está mostrando: se excluye de la recomendación.
  const excludeIds = useMemo(() => (shown ? [shown.dish.id] : EMPTY_EXCLUDE), [shown]);
  const { recommendation, reroll } = useRecommendation(input, excludeIds, {
    location: locationCoords,
    availability,
    recentRestaurantIds: recentRestaurants,
  });
  const [pendingReroll, setPendingReroll] = useState(false);

  const handleSurprise = useCallback(() => {
    if (!recommendation) return;
    haptic('success');
    setShown(recommendation);
    setPhase('result');
  }, [recommendation]);

  const handleReroll = useCallback(() => {
    haptic('light');
    if (shown) {
      // Evita que la siguiente recomendación caiga otra vez en el mismo restaurante.
      setRecentRestaurants((prev) => {
        const next = [...prev.filter((r) => r !== shown.dish.restaurantId), shown.dish.restaurantId];
        return next.slice(-RECENT_WINDOW);
      });
    }
    setPendingReroll(true);
    reroll();
  }, [reroll, shown]);

  // Al hacer "Otra", adopta la recomendación recién calculada. Se hace durante el
  // render (patrón recomendado por React) y solo cuando se pidió un reroll: guardar
  // también recalcula la recomendación (excluye lo guardado) y NO debe cambiar la tarjeta.
  if (pendingReroll) {
    if (!recommendation) {
      // No quedan alternativas compatibles: se queda el plato actual.
      setPendingReroll(false);
    } else if (recommendation !== shown) {
      setPendingReroll(false);
      setShown(recommendation);
    }
  }

  const handleBack = useCallback(() => {
    haptic('light');
    setPhase('checkin');
  }, []);

  const handleOrder = useCallback(() => {
    haptic('light');
    setSheetVisible(true);
  }, []);

  const handleSelectApp = useCallback(
    (_app: DeliveryAppId) => {
      haptic('light');
      if (shown) void openRestaurantOnGlovo(shown.dish.restaurantId);
    },
    [shown],
  );

  const closeSheet = useCallback(() => setSheetVisible(false), []);

  const handleToggleSave = useCallback(() => {
    if (!shown) return;
    haptic('medium');
    toggleFavorite(shown.dish.id);
  }, [shown, toggleFavorite]);

  const handleMealType = useCallback((m: MealType) => {
    haptic('selection');
    setMealType(m);
  }, []);
  const handleMood = useCallback((m: MoodId) => {
    haptic('selection');
    setMood(m);
  }, []);
  const handleBudget = useCallback((b: BudgetId) => {
    haptic('selection');
    setBudget(b);
  }, []);

  const isSaved = shown ? saved.includes(shown.dish.id) : false;

  const shownDistance = useMemo(() => {
    if (!shown || !locationCoords) return null;
    const r = getRestaurant(shown.dish.restaurantId);
    return r ? distanceToStore(locationCoords, r) : null;
  }, [shown, locationCoords]);

  return (
    <View style={styles.screen}>
      {phase === 'checkin' ? (
        <CheckInForm
          mealType={mealType}
          mood={mood}
          budget={budget}
          onMealType={handleMealType}
          onMood={handleMood}
          onBudget={handleBudget}
          onSubmit={handleSurprise}
          location={{ status: location.status, label: location.label, onRequest: location.resolve }}
        />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + spacing.lg, paddingBottom: bottomClearance },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cambiar selección"
            onPress={handleBack}
            style={styles.backBtn}
          >
            <Icon name="back" size={20} color={colors.ink600} strokeWidth={2.4} />
            <Text variant="caption" color={colors.ink600}>
              Cambiar
            </Text>
          </Pressable>

          {shown ? (
            <ResultCard
              recommendation={shown}
              saved={isSaved}
              distanceKm={shownDistance}
              onOrder={handleOrder}
              onReroll={handleReroll}
              onToggleSave={handleToggleSave}
            />
          ) : (
            <View style={styles.emptyResult}>
              <Text variant="heading">Sin resultados</Text>
              <Text variant="body">No hay nada que encaje con tu selección. Prueba con otro ánimo o presupuesto.</Text>
            </View>
          )}
        </ScrollView>
      )}

      <DeliverySheet
        visible={sheetVisible}
        dish={shown?.dish ?? null}
        apps={deliveryApps}
        onSelectApp={handleSelectApp}
        onClose={closeSheet}
      />
    </View>
  );
}
