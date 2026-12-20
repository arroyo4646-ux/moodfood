import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { DIETS } from '@/domain/catalogData';
import type { Diet } from '@/domain/types';
import { DietCard, ProgressBar, ScreenLayout, SelectionHint } from '@/features/onboarding';
import { usePreferencesStore } from '@/store/preferencesStore';

/** Onboarding 2/2: restricciones alimentarias; al continuar se completa el onboarding. */
export default function DietsScreen() {
  const router = useRouter();
  const diets = usePreferencesStore((s) => s.diets);
  const toggleDiet = usePreferencesStore((s) => s.toggleDiet);
  const completeOnboarding = usePreferencesStore((s) => s.completeOnboarding);

  const restrictive = diets.filter((d) => d !== 'ninguna');
  const count = restrictive.length;

  const rows: Diet[][] = [];
  for (let i = 0; i < DIETS.length; i += 2) rows.push(DIETS.slice(i, i + 2));

  return (
    <ScreenLayout
      top={<ProgressBar step={1} total={1} />}
      title="¿Alguna restricción?"
      subtitle="Cuéntanos qué comes (o no) para filtrar tus recomendaciones."
      footer={
        <>
          <SelectionHint
            testID="selection-hint"
            strong={
              count === 0 ? 'Sin restricciones' : `${count} ${count === 1 ? 'restricción' : 'restricciones'}`
            }
            rest={count === 0 ? 'Verás de todo' : 'Podrás cambiarlas en tu perfil'}
          />
          <Button
            label="Ver mi mano"
            testID="continue-button"
            onPress={() => {
              completeOnboarding();
              router.replace('/(tabs)/home');
            }}
          />
        </>
      }
    >
      <View style={styles.grid} testID="diet-grid">
        {rows.map((row, ri) => (
          <View key={row[0].id} style={styles.row}>
            {row.map((d, i) => (
              <DietCard
                key={d.id}
                diet={d}
                index={ri * 2 + i}
                active={diets.includes(d.id)}
                onPress={toggleDiet}
              />
            ))}
            {row.length === 1 ? <View style={styles.filler} /> : null}
          </View>
        ))}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 14 },
  row: { flexDirection: 'row', gap: 16 },
  filler: { flex: 1 },
});
