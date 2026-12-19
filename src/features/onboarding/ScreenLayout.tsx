import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { makeStyles, SCREEN_PADDING } from '@/theme';

import { useEntrance } from './animations';

export interface ScreenLayoutProps {
  /** Fila superior fija (barra de progreso). */
  top: ReactNode;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Zona inferior fija (píldora + botón). */
  footer?: ReactNode;
}

/** Estructura común del onboarding: cabecera, título, contenido con scroll y pie fijo. */
export function ScreenLayout({ top, title, subtitle, children, footer }: ScreenLayoutProps) {
  const styles = useStyles();
  const entrance = useEntrance(0);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Animated.View style={[styles.body, entrance]}>
        <View style={styles.top}>{top}</View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.titles}>
            <Text variant="display" accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text variant="body">{subtitle}</Text> : null}
          </View>
          {children}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </Animated.View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    body: { flex: 1 },
    top: { paddingHorizontal: SCREEN_PADDING, paddingTop: 12, paddingBottom: 16 },
    scroll: { flex: 1 },
    content: { paddingHorizontal: SCREEN_PADDING, paddingBottom: 20, gap: 20 },
    titles: { gap: 8 },
    footer: {
      paddingHorizontal: SCREEN_PADDING,
      paddingTop: 12,
      paddingBottom: 8,
      gap: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: c.line,
      backgroundColor: c.bg,
    },
  }),
);
