import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Háptica ligera al marcar/desmarcar. Nunca lanza (web, simulador sin motor). */
export function selectionHaptic(): void {
  if (Platform.OS === 'web') return;
  try {
    void Promise.resolve(Haptics.selectionAsync()).catch(() => {});
  } catch {
    // sin háptica disponible
  }
}
