import * as Haptics from 'expo-haptics';

export type HapticKind = 'light' | 'medium' | 'selection' | 'success' | 'warning';

/**
 * Háptica ligera para dar feedback táctil. No falla en simulador ni en web:
 * cualquier error se ignora silenciosamente.
 */
export function haptic(kind: HapticKind = 'light'): void {
  try {
    switch (kind) {
      case 'selection':
        Haptics.selectionAsync().catch(() => {});
        break;
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        break;
      case 'warning':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        break;
      case 'medium':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        break;
      default:
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        break;
    }
  } catch {
    // sin háptica disponible
  }
}
