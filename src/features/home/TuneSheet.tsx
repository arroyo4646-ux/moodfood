import { Modal, Pressable, ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { BUDGETS, DIETS, MEAL_TYPES } from '@/domain/catalogData';
import type { BudgetId, DietId, MealType } from '@/domain/types';
import { useTheme } from '@/theme';

import { MEAL_ICONS } from './moodMeta';
import { SelectChip } from './SelectChip';
import { useHomeStyles } from './useStyles';

export interface TuneSheetProps {
  visible: boolean;
  mealType: MealType;
  budget: BudgetId;
  diets: DietId[];
  onMealType: (m: MealType) => void;
  onBudget: (b: BudgetId) => void;
  onToggleDiet: (d: DietId) => void;
  onClose: () => void;
}

/** Hoja de ajustes de la mano: comida, presupuesto y restricciones. Cada cambio recalcula la mano al momento. */
export function TuneSheet({
  visible,
  mealType,
  budget,
  diets,
  onMealType,
  onBudget,
  onToggleDiet,
  onClose,
}: TuneSheetProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.sheetRoot}>
        <Pressable
          style={styles.sheetBackdrop}
          accessibilityRole="button"
          accessibilityLabel="Cerrar ajustes"
          onPress={onClose}
          testID="tune-backdrop"
        />
        <View style={styles.sheet} testID="tune-sheet">
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={styles.sheetTitle}>
              <Text variant="heading" accessibilityRole="header">
                Ajustar tu mano
              </Text>
              <Text variant="caption" color={colors.ink600}>
                Cambia comida, presupuesto o restricciones y la mano se recalcula al instante.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar ajustes"
              onPress={onClose}
              hitSlop={12}
              style={styles.sheetClose}
              testID="tune-close"
            >
              <Icon name="x" size={22} color={colors.ink600} strokeWidth={2.4} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 20 }}>
            <View style={styles.tuneSection}>
              <Text variant="label">Comida</Text>
              <View style={styles.chipsRow}>
                {MEAL_TYPES.map((m) => (
                  <SelectChip
                    key={m.id}
                    label={m.label}
                    icon={MEAL_ICONS[m.id]}
                    selected={mealType === m.id}
                    onPress={() => onMealType(m.id)}
                    testID={`tune-meal-${m.id}`}
                  />
                ))}
              </View>
            </View>

            <View style={styles.tuneSection}>
              <Text variant="label">Presupuesto</Text>
              <View style={styles.chipsRow}>
                {BUDGETS.map((b) => (
                  <SelectChip
                    key={b.id}
                    label={b.label}
                    leading={b.symbol}
                    selected={budget === b.id}
                    onPress={() => onBudget(b.id)}
                    testID={`tune-budget-${b.id}`}
                  />
                ))}
              </View>
            </View>

            <View style={styles.tuneSection}>
              <Text variant="label">Restricciones</Text>
              <View style={styles.chipsRow}>
                {DIETS.map((d) => (
                  <SelectChip
                    key={d.id}
                    label={d.label}
                    selected={diets.includes(d.id)}
                    onPress={() => onToggleDiet(d.id)}
                    testID={`tune-diet-${d.id}`}
                  />
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.sheetFooter}>
            <Button label="Ver mi mano" variant="brand" icon="check" onPress={onClose} testID="tune-done" />
          </View>
        </View>
      </View>
    </Modal>
  );
}