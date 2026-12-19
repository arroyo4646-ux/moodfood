import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { DELIVERY_APPS } from '@/domain/catalogData';
import type { DeliveryAppId } from '@/domain/types';
import { spacing, useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

const SPRING = { damping: 22, stiffness: 220, mass: 0.9 };

export interface DeliverySheetProps {
  visible: boolean;
  dishName: string;
  /** Apps de delivery que el usuario tiene seleccionadas. */
  apps: DeliveryAppId[];
  onSelectApp: (app: DeliveryAppId) => void;
  onClose: () => void;
}

/** Hoja inferior para elegir la app con la que pedir el plato. */
export function DeliverySheet({ visible, dishName, apps, onSelectApp, onClose }: DeliverySheetProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const { height } = useWindowDimensions();
  const sheetHeight = Math.min(height * 0.62, 520);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      progress.set(0);
      progress.set(reduce ? withTiming(1, { duration: 200 }) : withSpring(1, SPRING));
    }
  }, [visible, progress, reduce]);

  const close = () => {
    progress.set(
      withTiming(0, { duration: reduce ? 120 : 200 }, (done) => {
        if (done) runOnJS(onClose)();
      }),
    );
  };

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.get()) * sheetHeight }] }));

  const available = DELIVERY_APPS.filter((a) => apps.includes(a.id));

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <View style={styles.sheetRoot}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.sheetBackdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            onPress={close}
          />
        </Animated.View>

        <Animated.View
          style={[styles.sheet, sheetStyle, { paddingBottom: spacing.xl + Math.max(insets.bottom, spacing.md) }]}
        >
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={{ gap: spacing.xs }}>
              <Text variant="heading">Pedir a domicilio</Text>
              <Text variant="caption" numberOfLines={1}>
                {dishName}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              onPress={close}
              hitSlop={12}
              style={styles.sheetClose}
            >
              <Icon name="x" size={22} color={colors.ink600} strokeWidth={2.4} />
            </Pressable>
          </View>

          {available.length === 0 ? (
            <View style={styles.emptySheet}>
              <Icon name="cart" size={32} color={colors.ink300} />
              <Text variant="body" style={{ textAlign: 'center' }}>
                No tienes ninguna app de delivery seleccionada.
              </Text>
              <Text variant="caption" style={{ textAlign: 'center' }}>
                Añade una en tu perfil para pedir el plato.
              </Text>
            </View>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {available.map((app) => (
                <Pressable
                  key={app.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Pedir con ${app.name}`}
                  onPress={() => {
                    onSelectApp(app.id);
                    close();
                  }}
                  style={({ pressed }) => [styles.appRow, { opacity: pressed ? 0.85 : 1 }]}
                >
                  <View style={[styles.appDot, { backgroundColor: app.color }]}>
                    <Text style={styles.appMonogram}>{app.name.charAt(0)}</Text>
                  </View>
                  <Text variant="bodyStrong" style={{ flex: 1 }}>
                    {app.name}
                  </Text>
                  <Icon name="next" size={20} color={colors.ink300} strokeWidth={2.4} />
                </Pressable>
              ))}
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}
