import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { BUDGETS, MEAL_TYPES, MOODS } from '@/domain/catalogData';
import type { BudgetId, MealType, MoodId } from '@/domain/types';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import { spacing } from '@/theme';

import { greetingNow } from './greeting';
import { MoodTile } from './MoodTile';
import { SelectChip } from './SelectChip';
import { useHomeStyles } from './useStyles';

export interface CheckInFormProps {
  mealType: MealType;
  mood: MoodId;
  budget: BudgetId;
  onMealType: (m: MealType) => void;
  onMood: (m: MoodId) => void;
  onBudget: (b: BudgetId) => void;
  onSubmit: () => void;
}

/** Estado inicial: saludo + selectores de comida, ánimo y presupuesto. */
export function CheckInForm({ mealType, mood, budget, onMealType, onMood, onBudget, onSubmit }: CheckInFormProps) {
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
        <Text variant="heading">{greetingNow()}</Text>
        <Text variant="display">¿Qué te apetece?</Text>
      </View>

      <View style={styles.section}>
        <Text variant="label">Comida</Text>
        <View style={styles.chipsRow}>
          {MEAL_TYPES.map((m) => (
            <SelectChip
              key={m.id}
              label={m.label}
              leading={m.emoji}
              selected={mealType === m.id}
              onPress={() => onMealType(m.id)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="label">¿Cómo te sientes?</Text>
        <View style={styles.moodGrid}>
          {MOODS.map((m) => (
            <MoodTile key={m.id} label={m.label} emoji={m.emoji} selected={mood === m.id} onPress={() => onMood(m.id)} />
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
            />
          ))}
        </View>
      </View>

      <Button label="Sorpréndeme" variant="brand" icon="sparkle" onPress={onSubmit} testID="surprise-button" />
    </ScrollView>
  );
}
