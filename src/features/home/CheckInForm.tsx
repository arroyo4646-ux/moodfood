import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import type { IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { BUDGETS, MEAL_TYPES, MOODS } from '@/domain/catalogData';
import type { BudgetId, MealType, MoodId } from '@/domain/types';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import type { LocationStatus } from '@/store/locationStore';
import { spacing } from '@/theme';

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
    onRequest: () => void;
  };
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
          Madrid · Glovo
        </Text>
        <Text variant="heading">{greetingNow()}</Text>
        <Text variant="display">¿Qué te apetece?</Text>
        <LocationBar status={location.status} label={location.label} onRequest={location.onRequest} />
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
