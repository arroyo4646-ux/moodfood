import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

export interface ProgressBarProps {
  step: number;
  total?: number;
}

/** Barra de progreso del onboarding en segmentos (paso 1 de 2, etc.). */
export function ProgressBar({ step, total = 2 }: ProgressBarProps) {
  const { colors } = useTheme();
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityLabel={`Paso ${step} de ${total}`}
      accessibilityValue={{ min: 0, max: total, now: step }}
      testID="progress-bar"
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          testID={`progress-segment-${i + 1}`}
          style={[styles.segment, { backgroundColor: i < step ? colors.primaryDeep : colors.line }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  segment: { flex: 1, height: 6, borderRadius: 3 },
});
