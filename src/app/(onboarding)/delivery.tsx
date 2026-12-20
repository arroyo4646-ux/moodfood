import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { DELIVERY_APPS } from '@/domain/catalogData';
import type { DeliveryApp } from '@/domain/types';
import { DeliveryTile, ProgressBar, ScreenLayout, SelectionHint } from '@/features/onboarding';
import { usePreferencesStore } from '@/store/preferencesStore';

/** Onboarding 2/3: apps de delivery. Al terminar abre el descubrimiento. */
export default function DeliveryScreen() {
  const router = useRouter();
  const deliveryApps = usePreferencesStore((s) => s.deliveryApps);
  const toggleDeliveryApp = usePreferencesStore((s) => s.toggleDeliveryApp);

  const count = deliveryApps.length;

  const rows: DeliveryApp[][] = [];
  for (let i = 0; i < DELIVERY_APPS.length; i += 2) rows.push(DELIVERY_APPS.slice(i, i + 2));

  const finish = () => {
    usePreferencesStore.getState().completeOnboarding();
    router.replace('/(tabs)/home');
  };

  return (
    <ScreenLayout
      top={<ProgressBar step={2} total={2} />}
      title="¿Dónde pides?"
      subtitle="De momento trabajamos solo con Glovo: abriremos la tienda exacta de cada restaurante cerca de ti."
      footer={
        <>
          <SelectionHint
            testID="selection-hint"
            strong={count === 0 ? 'Sin app' : 'Glovo activado'}
            rest="Podrás cambiarlo en tu perfil"
          />
          <Button label="Empezar a descubrir" testID="continue-button" onPress={finish} />
        </>
      }
    >
      <View style={styles.grid} testID="delivery-grid">
        {rows.map((row, ri) => (
          <View key={row[0].id} style={styles.row}>
            {row.map((a, i) => (
              <DeliveryTile
                key={a.id}
                app={a}
                index={ri * 2 + i}
                active={deliveryApps.includes(a.id)}
                onPress={toggleDeliveryApp}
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
