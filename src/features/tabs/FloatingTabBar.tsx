import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import {
  TAB_BAR_BOTTOM_GAP,
  TAB_BAR_HEIGHT,
  TAB_BAR_MIN_BOTTOM,
} from '@/features/tabs/tabBarInset';
import { makeStyles, shadows, useTheme } from '@/theme';

export const TAB_ITEMS: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Descubrir', icon: 'bowl' },
  list: { label: 'Mi lista', icon: 'heart' },
  profile: { label: 'Perfil', icon: 'profile' },
};

/** Barra de pestañas flotante: píldora con el ítem activo expandido. */
export function FloatingTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useStyles();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: Math.max(insets.bottom, TAB_BAR_MIN_BOTTOM) + TAB_BAR_BOTTOM_GAP }]}
      testID="floating-tab-bar"
    >
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const meta = TAB_ITEMS[route.name];
          if (!meta) return null;
          const focused = state.index === index;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              testID={`tab-${route.name}`}
              accessibilityRole="tab"
              accessibilityLabel={meta.label}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              style={[styles.item, focused && styles.itemActive]}
            >
              <Icon name={meta.icon} size={24} color={focused ? colors.ink900 : colors.ink600} strokeWidth={focused ? 2.2 : 2} />
              {focused ? (
                <Text variant="bodyStrong" style={styles.label} testID={`tab-label-${route.name}`}>
                  {meta.label}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: 24, right: 24 },
    bar: {
      height: TAB_BAR_HEIGHT,
      borderRadius: TAB_BAR_HEIGHT / 2,
      backgroundColor: c.card,
      borderWidth: 1.5,
      borderColor: c.line,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 10,
      ...shadows.soft,
    },
    item: {
      height: 52,
      minWidth: 52,
      borderRadius: 26,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    itemActive: { backgroundColor: c.primarySoft, paddingHorizontal: 22 },
    label: { fontSize: 16 },
  }),
);
