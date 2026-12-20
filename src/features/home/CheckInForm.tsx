import { ScrollView, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import type { IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { CATALOG_RADIUS_KM } from '@/config/api';
import { BUDGETS, MEAL_TYPES, MOODS } from '@/domain/catalogData';
import { formatDistance } from '@/domain/geo';
import type { BudgetId, MealType, MoodId } from '@/domain/types';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import type { CatalogStatus } from '@/store/catalogStore';
import type { LocationStatus } from '@/store/locationStore';
import { spacing, useTheme } from '@/theme';

import { greetingNow } from './greeting';
import { LocationBar } from './LocationBar';
import { MoodTile } from './MoodTile';
import { SelectChip } from './SelectChip';
import { useHomeStyles } from './useStyles';

export const MEAL_ICONS: Record<MealType, IconName> = {
  desayuno: 'sun',
  comida: 'utensils',
  merienda: 'coffee',
  cena: 'moon',
};

export const MOOD_ICONS: Record<MoodId, IconName> = {
  cansado: 'batteryLow',
  feliz: 'smile',
  estresado: 'wind',
  hambriento: 'flame',
  aventurero: 'compass',
  ligero: 'leaf',
  triste: 'cloudRain',
  celebracion: 'sparkle',
};

export interface CheckInCatalogInfo {
  status: CatalogStatus;
  storeCount: number;
  openCount: number;
  closedCount: number;
  nearestKm: number | null;
  error: string | null;
  onRetry: () => void;
}

export interface CheckInFormProps {
  mealType: MealType;
  mood: MoodId;
  budget: BudgetId;
  onMealType: (m: MealType) => void;
  onMood: (m: MoodId) => void;
  onBudget: (b: BudgetId) => void;
  onSubmit: () => void;
  location: {
    status: LocationStatus;
    label: string | null;
    canAskAgain: boolean | null;
    onRequest: () => void;
    onOpenSettings: () => void;
  };
  catalog?: CheckInCatalogInfo;
}

/** Aviso bajo la ubicación: cuántos locales reales de Glovo hay cerca y su estado. */
function CatalogNote({ catalog }: { catalog: CheckInCatalogInfo }) {
  const styles = useHomeStyles();
  const { colors } = useTheme();

  let message: string;
  let canRetry = false;
  if (catalog.status === 'loading' || catalog.status === 'idle') {
    message = 'Buscando locales de Glovo cerca de ti…';
  } else if (catalog.status === 'error') {
    message = catalog.error ?? 'No se pudo cargar el catálogo cercano.';
    canRetry = true;
  } else if (catalog.storeCount === 0) {
    message =
      catalog.nearestKm != null
        ? `No hay tiendas de Glovo a menos de ${CATALOG_RADIUS_KM} km. La más cercana está a ${formatDistance(catalog.nearestKm)}.`
        : `No hay tiendas de Glovo a menos de ${CATALOG_RADIUS_KM} km de tu ubicación.`;
  } else if (catalog.openCount === 0 && catalog.closedCount === catalog.storeCount) {
    message = 'Ahora mismo no hay locales abiertos cerca. Te mostramos su carta por si quieres verla.';
  } else if (catalog.openCount === 0) {
    message = `${catalog.storeCount} ${catalog.storeCount === 1 ? 'local' : 'locales'} de Glovo a menos de ${CATALOG_RADIUS_KM} km. Consultando cuáles están abiertos ahora…`;
  } else {
    message = `${catalog.storeCount} ${catalog.storeCount === 1 ? 'local' : 'locales'} de Glovo a menos de ${CATALOG_RADIUS_KM} km · ${catalog.openCount} ${catalog.openCount === 1 ? 'abierto' : 'abiertos'} ahora.`;
  }

  return (
    <View style={styles.catalogNote} testID="catalog-note">
      <Text variant="caption" color={colors.ink900} style={styles.catalogNoteText}>
        {message}
      </Text>
      {canRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reintentar cargar el catálogo"
          testID="catalog-retry"
          onPress={catalog.onRetry}
          style={styles.catalogRetry}
        >
          <Text variant="caption" color={colors.primaryDeep} style={{ fontWeight: '700' }}>
            Reintentar
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Estado inicial: saludo + selectores de comida, ánimo y presupuesto. */
export function CheckInForm({
  mealType,
  mood,
  budget,
  onMealType,
  onMood,
  onBudget,
  onSubmit,
  location,
  catalog,
}: CheckInFormProps) {
  const styles = useHomeStyles();
  const insets = useSafeAreaInsets();
  const bottomClearance = useTabBarClearance();
  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + spacing.lg, paddingBottom: bottomClearance },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.greetingRow}>
        <Text variant="caption" color="#E84A1F" style={styles.eyebrow}>
          Glovo · Cerca de ti
        </Text>
        <Text variant="heading">{greetingNow()}</Text>
        <Text variant="display">¿Qué te apetece?</Text>
        <LocationBar
          status={location.status}
          label={location.label}
          canAskAgain={location.canAskAgain}
          onRequest={location.onRequest}
          onOpenSettings={location.onOpenSettings}
        />
        {catalog ? <CatalogNote catalog={catalog} /> : null}
      </View>

      <View style={styles.section}>
        <Text variant="label">Comida</Text>
        <View style={styles.chipsRow}>
          {MEAL_TYPES.map((m) => (
            <SelectChip
              key={m.id}
              label={m.label}
              icon={MEAL_ICONS[m.id]}
              selected={mealType === m.id}
              onPress={() => onMealType(m.id)}
              testID={`meal-${m.id}`}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="label">¿Cómo te sientes?</Text>
        <View style={styles.moodGrid}>
          {MOODS.map((m) => (
            <MoodTile
              key={m.id}
              label={m.label}
              icon={MOOD_ICONS[m.id]}
              selected={mood === m.id}
              onPress={() => onMood(m.id)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="label">Presupuesto</Text>
        <View style={styles.chipsRow}>
          {BUDGETS.map((b) => (
            <SelectChip
              key={b.id}
              label={b.label}
              leading={b.symbol}
              selected={budget === b.id}
              onPress={() => onBudget(b.id)}
              testID={`budget-${b.id}`}
            />
          ))}
        </View>
      </View>

      <Button label="Sorpréndeme" variant="brand" icon="sparkle" onPress={onSubmit} testID="surprise-button" />
    </ScrollView>
  );
}
