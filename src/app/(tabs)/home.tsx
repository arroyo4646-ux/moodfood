import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlovoLogo } from '@/components/food/FoodImages';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { CATALOG_RADIUS_KM } from '@/config/api';
import { useHand } from '@/data/hooks';
import { MEAL_TYPES, MOODS } from '@/domain/catalogData';
import { formatDistance } from '@/domain/geo';
import type { BudgetId, DietId, MatchInput, MealType, MoodId } from '@/domain/types';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import { currentCoords, useCurrentLocation } from '@/features/location/useLocation';
import { openDishOnGlovo } from '@/features/links/openDelivery';
import { useCatalogStore } from '@/store/catalogStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { spacing, useTheme } from '@/theme';

import { mealNow } from '@/features/home/greeting';
import { HandCarousel } from '@/features/home/HandCarousel';
import { haptic } from '@/features/home/haptics';
import { LocationBar } from '@/features/home/LocationBar';
import { MEAL_HOOKS, MOOD_ICONS, formatClock } from '@/features/home/moodMeta';
import { SelectChip } from '@/features/home/SelectChip';
import { StateCard } from '@/features/home/StateCard';
import { TuneSheet } from '@/features/home/TuneSheet';
import { useHomeStyles } from '@/features/home/useStyles';

/** Placeholder de carga mientras se pide el catálogo real de Glovo. */
function HandLoading() {
  const styles = useHomeStyles();
  return (
    <View style={styles.loadingCard} testID="home-loading">
      <View style={styles.loadingArt} />
      <View style={styles.loadingBody}>
        <View style={[styles.loadingLine, { width: '72%' }]} />
        <View style={[styles.loadingLine, styles.loadingLineShort]} />
        <View style={[styles.loadingLine, { width: '46%' }]} />
      </View>
    </View>
  );
}

/**
 * Home — "La mano de 3": tres platos reales de Glovo cerca del usuario,
 * el primero es la mejor apuesta. Pedir abre la ficha exacta en Glovo en un toque.
 * Sin "Otra", sin favoritos y sin "Mi lista": la decisión es inmediata.
 */
export default function HomeScreen() {
  const { colors } = useTheme();
  const styles = useHomeStyles();
  const insets = useSafeAreaInsets();
  const bottomClearance = useTabBarClearance();

  const [mealType, setMealType] = useState<MealType>(() => mealNow());
  const [mood, setMood] = useState<MoodId>('feliz');
  const [tuneOpen, setTuneOpen] = useState(false);
  const [handIndex, setHandIndex] = useState(0);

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
  const budget = usePreferencesStore((s) => s.budget);
  const setBudgetPref = usePreferencesStore((s) => s.setBudget);
  const toggleDietPref = usePreferencesStore((s) => s.toggleDiet);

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

  const input = useMemo<MatchInput>(
    () => ({ mealType, mood, budget, diets }),
    [mealType, mood, budget, diets],
  );
  const { hand, deal, reset } = useHand(input, { location: locationCoords });

  const handleMood = useCallback(
    (m: MoodId) => {
      haptic('selection');
      setMood(m);
      reset();
      setHandIndex(0);
    },
    [reset],
  );

  const handleDeal = useCallback(() => {
    haptic('success');
    deal();
    setHandIndex(0);
  }, [deal]);

  const handleOrder = useCallback((dishId: string) => {
    haptic('light');
    void openDishOnGlovo(dishId);
  }, []);

  const handleMealType = useCallback(
    (m: MealType) => {
      haptic('selection');
      setMealType(m);
      reset();
      setHandIndex(0);
    },
    [reset],
  );

  const handleBudget = useCallback(
    (b: BudgetId) => {
      haptic('selection');
      setBudgetPref(b);
      reset();
      setHandIndex(0);
    },
    [reset, setBudgetPref],
  );

  const handleToggleDiet = useCallback(
    (d: DietId) => {
      haptic('selection');
      toggleDietPref(d);
      reset();
      setHandIndex(0);
    },
    [reset, toggleDietPref],
  );

  const handleRetry = useCallback(() => {
    if (latitude != null && longitude != null) {
      void loadCatalog({ latitude, longitude }, { force: true });
    } else {
      location.resolve();
    }
  }, [latitude, longitude, loadCatalog, location]);

  const openTune = useCallback(() => {
    haptic('light');
    setTuneOpen(true);
  }, []);
  const closeTune = useCallback(() => setTuneOpen(false), []);

  // Línea de estado de ubicación + catálogo bajo el titular.
  const status = useMemo(() => {
    if (location.status === 'requesting') {
      return { color: colors.ink300, text: 'Pidiendo tu ubicación…' };
    }
    if (location.status === 'denied') {
      return { color: colors.nope, text: 'Activa tu ubicación para ver lo que tienes cerca.' };
    }
    if (location.status === 'unavailable') {
      return { color: colors.nope, text: 'No pudimos obtener tu ubicación.' };
    }
    if (catalogStatus === 'loading' || catalogStatus === 'idle') {
      return { color: colors.ink300, text: 'Buscando locales de Glovo cerca de ti…' };
    }
    if (catalogStatus === 'error') {
      return { color: colors.nope, text: catalogError ?? 'No se pudo cargar el catálogo cercano.' };
    }
    if (catalogStoreCount === 0) {
      return {
        color: colors.nope,
        text:
          catalogNearestKm != null
            ? `Sin tiendas de Glovo a menos de ${CATALOG_RADIUS_KM} km · la más cercana, a ${formatDistance(catalogNearestKm)}.`
            : `Sin tiendas de Glovo a menos de ${CATALOG_RADIUS_KM} km de tu ubicación.`,
      };
    }
    if (catalogOpenCount === 0) {
      return {
        color: colors.gold,
        text:
          catalogClosedCount === catalogStoreCount
            ? 'Ahora mismo no hay locales abiertos cerca. Te mostramos su carta por si quieres verla.'
            : `${catalogStoreCount} ${catalogStoreCount === 1 ? 'local' : 'locales'} de Glovo cerca. Consultando cuáles están abiertos…`,
      };
    }
    return {
      color: colors.like,
      text: `${catalogStoreCount} ${catalogStoreCount === 1 ? 'local' : 'locales'} de Glovo a menos de ${CATALOG_RADIUS_KM} km · ${catalogOpenCount} ${catalogOpenCount === 1 ? 'abierto' : 'abiertos'} ahora.`,
    };
  }, [
    location.status,
    catalogStatus,
    catalogError,
    catalogStoreCount,
    catalogOpenCount,
    catalogClosedCount,
    catalogNearestKm,
    colors.ink300,
    colors.nope,
    colors.gold,
    colors.like,
  ]);

  const mealLabel = MEAL_TYPES.find((m) => m.id === mealType)?.label ?? '';
  const atEnd = hand.length > 0 && handIndex >= hand.length - 1;

  const content = (() => {
    if (location.status === 'denied') {
      return location.canAskAgain === false ? (
        <StateCard
          icon="pin"
          title="Activa la ubicación en Ajustes"
          body="iOS solo muestra el permiso una vez. Abre Ajustes > Expo Go > Ubicación y elige «Al usar la app»."
          action={{ label: 'Abrir Ajustes', icon: 'pin', onPress: location.openSettings }}
          testID="state-location-settings"
        />
      ) : (
        <StateCard
          icon="pin"
          title="Activa tu ubicación"
          body="Moodfood necesita tu ubicación para buscar locales de Glovo que te puedan repartir."
          action={{ label: 'Usar mi ubicación', icon: 'pin', onPress: location.resolve }}
          testID="state-location-ask"
        />
      );
    }
    if (location.status === 'unavailable') {
      return (
        <StateCard
          icon="refresh"
          title="No pudimos obtener tu ubicación"
          body="Comprueba que la ubicación del iPhone está activada y vuelve a intentarlo."
          action={{ label: 'Reintentar', icon: 'refresh', onPress: location.resolve }}
          testID="state-location-unavailable"
        />
      );
    }
    if (latitude == null || longitude == null) return <HandLoading />;
    if (catalogStatus === 'loading' || catalogStatus === 'idle') return <HandLoading />;
    if (catalogStatus === 'error') {
      return (
        <StateCard
          icon="refresh"
          title="Sin conexión con el catálogo"
          body={catalogError ?? 'No se pudo cargar el catálogo cercano.'}
          action={{ label: 'Reintentar', icon: 'refresh', onPress: handleRetry }}
          testID="state-catalog-error"
        />
      );
    }
    if (catalogStoreCount === 0) {
      return (
        <StateCard
          icon="pin"
          title="No hay tiendas de Glovo cerca"
          body={
            catalogNearestKm != null
              ? `No hay locales de Glovo a menos de ${CATALOG_RADIUS_KM} km. La tienda más cercana está a ${formatDistance(catalogNearestKm)}.`
              : `No hay locales de Glovo a menos de ${CATALOG_RADIUS_KM} km de tu ubicación.`
          }
          testID="state-no-stores"
        />
      );
    }
    if (catalogDishCount === 0) {
      return (
        <StateCard
          icon="bowl"
          title="Sin platos disponibles"
          body="Las tiendas cercanas no tienen platos disponibles ahora mismo."
          testID="state-no-dishes"
        />
      );
    }
    if (hand.length === 0) {
      return (
        <StateCard
          icon="filter"
          title="Sin resultados"
          body="No hay platos cercanos que encajen con tu selección. Prueba con otro ánimo, presupuesto o dieta."
          action={{ label: 'Ajustar', icon: 'filter', onPress: openTune }}
          testID="state-empty"
        />
      );
    }
    return (
      <View style={styles.handSection}>
        <View style={styles.handHeader}>
          <Text variant="label" color={colors.primaryDeep}>
            Tu mano
          </Text>
          <Text variant="caption" color={colors.ink600} style={styles.handCount}>
            {hand.length} {hand.length === 1 ? 'plato real' : 'platos reales'} · el 1.º es la mejor apuesta
          </Text>
        </View>

        <HandCarousel
          key={hand.map((r) => r.dish.id).join('|')}
          hand={hand}
          index={Math.min(handIndex, hand.length - 1)}
          onIndexChange={setHandIndex}
          onOrder={handleOrder}
        />

        {atEnd ? (
          <View style={styles.handActions}>
            <Button label="Otra mano" variant="outline" icon="shuffle" onPress={handleDeal} testID="deal-button" />
            <Text variant="caption" color={colors.ink600} style={styles.handHint}>
              Te enseñamos otra mano nueva, sin repetir los platos que ya has visto.
            </Text>
          </View>
        ) : null}

        <View style={styles.glovoNote} testID="glovo-note">
          <GlovoLogo style={styles.glovoNoteLogo} />
          <Text variant="caption" color={colors.ink900} style={styles.glovoNoteText}>
            Pedimos en la tienda real de Glovo más cercana: el precio y la ficha son los de la app.
          </Text>
        </View>
      </View>
    );
  })();

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + spacing.lg, paddingBottom: bottomClearance },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.topRow}>
            <View style={styles.locationWrap}>
              <LocationBar
                status={location.status}
                label={location.label}
                canAskAgain={location.canAskAgain}
                onRequest={location.resolve}
                onOpenSettings={location.openSettings}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ajustar comida, presupuesto y restricciones"
              onPress={openTune}
              style={({ pressed }) => [styles.tuneButton, pressed && { opacity: 0.7 }]}
              testID="tune-button"
            >
              <Icon name="filter" size={15} color={colors.ink900} strokeWidth={2.2} />
              <Text variant="caption" color={colors.ink900} style={styles.tuneText}>
                Ajustar
              </Text>
            </Pressable>
          </View>

          <Text variant="caption" color={colors.primaryDeep} style={styles.eyebrow} testID="home-eyebrow">
            {`${mealLabel} · ${formatClock()}`}
          </Text>
          <Text variant="display" style={styles.heroTitle} accessibilityRole="header">
            {MEAL_HOOKS[mealType].title}
          </Text>
          <Text variant="body" color={colors.ink600} style={styles.heroSubtitle}>
            {MEAL_HOOKS[mealType].subtitle}
          </Text>

          <View style={styles.statusRow} testID="catalog-status">
            <View style={[styles.statusDot, { backgroundColor: status.color }]} />
            <Text variant="caption" color={colors.ink600} style={styles.statusText} numberOfLines={2}>
              {status.text}
            </Text>
          </View>
        </View>

        <View style={styles.moodSection}>
          <View style={styles.moodLabelRow}>
            <Text variant="label">¿Cómo te sientes?</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.moodScroll}
            contentContainerStyle={styles.moodContent}
          >
            {MOODS.map((m) => (
              <SelectChip
                key={m.id}
                label={m.label}
                icon={MOOD_ICONS[m.id]}
                selected={mood === m.id}
                onPress={() => handleMood(m.id)}
                testID={`mood-${m.id}`}
              />
            ))}
          </ScrollView>
        </View>

        {content}
      </ScrollView>

      <TuneSheet
        visible={tuneOpen}
        mealType={mealType}
        budget={budget}
        diets={diets}
        onMealType={handleMealType}
        onBudget={handleBudget}
        onToggleDiet={handleToggleDiet}
        onClose={closeTune}
      />
    </View>
  );
}