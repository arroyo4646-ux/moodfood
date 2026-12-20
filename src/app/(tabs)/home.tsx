import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { CATALOG_RADIUS_KM } from '@/config/api';
import { getRestaurant, useRecommendation } from '@/data/hooks';
import { distanceToStore, formatDistance } from '@/domain/geo';
import type { BudgetId, DeliveryAppId, MatchInput, MealType, MoodId, Recommendation } from '@/domain/types';
import { currentCoords, useCurrentLocation } from '@/features/location/useLocation';
import { openRestaurantOnGlovo } from '@/features/links/openDelivery';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import { useCatalogStore } from '@/store/catalogStore';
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

  const location = useCurrentLocation();
  const locationCoords = currentCoords(location);
  const latitude = locationCoords?.latitude ?? null;
  const longitude = locationCoords?.longitude ?? null;

  const catalogStatus = useCatalogStore((s) => s.status);
  const catalogError = useCatalogStore((s) => s.error);
  const catalogStoreCount = useCatalogStore((s) => s.stores.length);
  const catalogOpenCount = useCatalogStore((s) => s.stores.filter((r) => r.open === true).length);
  const catalogClosedCount = useCatalogStore((s) => s.stores.filter((r) => r.open === false).length);
  const catalogDishCount = useCatalogStore((s) => s.dishes.length);
  const catalogNearestKm = useCatalogStore((s) => s.nearestKm);
  const loadCatalog = useCatalogStore((s) => s.loadFor);

  const diets = usePreferencesStore((s) => s.diets);
  const deliveryApps = usePreferencesStore((s) => s.deliveryApps);
  const saved = useFavoritesStore((s) => s.saved);
  const toggleFavorite = useFavoritesStore((s) => s.toggle);

  // Pide la ubicación automáticamente la primera vez (sin obligar a tocar el chip).
  const locationResolve = location.resolve;
  useEffect(() => {
    if (location.status === 'idle') locationResolve();
  }, [location.status, locationResolve]);

  // Carga el catálogo real de Glovo alrededor de la ubicación (5 km, sin fallback a tiendas lejanas).
  useEffect(() => {
    if (latitude != null && longitude != null) {
      void loadCatalog({ latitude, longitude });
    }
  }, [latitude, longitude, loadCatalog]);

  const input = useMemo<MatchInput>(() => ({ mealType, mood, budget, diets }), [mealType, mood, budget, diets]);
  // "Otra" nunca repite el plato que se está mostrando: se excluye de la recomendación.
  const excludeIds = useMemo(() => (shown ? [shown.dish.id] : EMPTY_EXCLUDE), [shown]);
  const { recommendation, reroll } = useRecommendation(input, excludeIds, {
    location: locationCoords,
    recentRestaurantIds: recentRestaurants,
  });
  const [pendingReroll, setPendingReroll] = useState(false);

  const handleSurprise = useCallback(() => {
    if (!recommendation) {
      haptic('light');
      setShown(null);
      setPhase('result');
      return;
    }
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

  const handleRetry = useCallback(() => {
    if (latitude != null && longitude != null) {
      void loadCatalog({ latitude, longitude }, { force: true });
    } else {
      location.resolve();
    }
  }, [latitude, longitude, loadCatalog, location]);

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
    if (!shown) return null;
    const r = getRestaurant(shown.dish.restaurantId);
    if (!r) return shown.dish.distanceKm ?? null;
    return locationCoords ? distanceToStore(locationCoords, r) : (r.distanceKm ?? null);
  }, [shown, locationCoords]);

  const emptyResult = useMemo(() => {
    if (location.status === 'denied') {
      if (location.canAskAgain === false) {
        return {
          title: 'Activa la ubicación en Ajustes',
          body: 'iOS solo muestra el permiso una vez. Abre Ajustes > Expo Go > Ubicación y elige «Al usar la app».',
          action: {
            label: 'Abrir Ajustes',
            icon: 'pin' as const,
            onPress: location.openSettings,
          },
        };
      }
      return {
        title: 'Activa tu ubicación',
        body: 'Moodfood necesita tu ubicación para buscar locales de Glovo que te puedan repartir.',
        action: { label: 'Usar mi ubicación', icon: 'pin' as const, onPress: location.resolve },
      };
    }
    if (location.status === 'unavailable') {
      return {
        title: 'No pudimos obtener tu ubicación',
        body: 'Comprueba que la ubicación del iPhone está activada y vuelve a intentarlo.',
        action: { label: 'Reintentar', icon: 'refresh' as const, onPress: location.resolve },
      };
    }
    if (catalogStatus === 'loading' || catalogStatus === 'idle') {
      return {
        title: 'Buscando locales de Glovo…',
        body: 'Estamos cargando los platos reales de Glovo cerca de ti.',
      };
    }
    if (catalogStatus === 'error') {
      return {
        title: 'Sin conexión con el catálogo',
        body: catalogError ?? 'No se pudo cargar el catálogo cercano.',
        action: { label: 'Reintentar', icon: 'refresh' as const, onPress: handleRetry },
      };
    }
    if (catalogStoreCount === 0) {
      return {
        title: 'No hay tiendas de Glovo cerca',
        body:
          catalogNearestKm != null
            ? `No hay locales de Glovo a menos de ${CATALOG_RADIUS_KM} km. La tienda más cercana está a ${formatDistance(catalogNearestKm)}.`
            : `No hay locales de Glovo a menos de ${CATALOG_RADIUS_KM} km de tu ubicación.`,
      };
    }
    if (catalogDishCount === 0) {
      return {
        title: 'Sin platos disponibles',
        body: 'Las tiendas cercanas no tienen platos disponibles ahora mismo.',
      };
    }
    return {
      title: 'Sin resultados',
      body: 'No hay platos cercanos que encajen con tu selección. Prueba con otro ánimo, presupuesto o dieta.',
    };
  }, [
    location.status,
    location.canAskAgain,
    location.openSettings,
    location.resolve,
    catalogStatus,
    catalogError,
    catalogStoreCount,
    catalogNearestKm,
    catalogDishCount,
    handleRetry,
  ]);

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
          location={{
            status: location.status,
            label: location.label,
            canAskAgain: location.canAskAgain,
            onRequest: location.resolve,
            onOpenSettings: location.openSettings,
          }}
          catalog={{
            status: catalogStatus,
            storeCount: catalogStoreCount,
            openCount: catalogOpenCount,
            closedCount: catalogClosedCount,
            nearestKm: catalogNearestKm,
            error: catalogError,
            onRetry: handleRetry,
          }}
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
            <View style={styles.emptyResult} testID="result-empty">
              <Text variant="heading" style={{ textAlign: 'center' }}>
                {emptyResult.title}
              </Text>
              <Text variant="body" style={{ textAlign: 'center' }}>
                {emptyResult.body}
              </Text>
              {emptyResult.action ? (
                <Button
                  label={emptyResult.action.label}
                  variant="brand"
                  icon={emptyResult.action.icon}
                  onPress={emptyResult.action.onPress}
                  testID="result-empty-action"
                />
              ) : null}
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
