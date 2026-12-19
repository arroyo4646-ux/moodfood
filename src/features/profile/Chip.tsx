import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { makeStyles, radius, useTheme } from '@/theme';

const SPRING = { damping: 14, stiffness: 240 };

export interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  role: 'checkbox' | 'radio';
  testID?: string;
}

/** Chip seleccionable con escala de pulsación y "pop" spring al cambiar de estado. */
export function Chip({ label, selected, onPress, role, testID }: ChipProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const pop = useSharedValue(selected ? 1 : 0.92);

  useEffect(() => {
    pop.value = withSpring(selected ? 1 : 0.92, SPRING);
  }, [selected, pop]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pop.value * scale.value }],
  }));

  const fg = selected ? colors.onPrimary : colors.ink900;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        testID={testID}
        accessibilityRole={role}
        accessibilityLabel={label}
        accessibilityState={role === 'checkbox' ? { checked: selected } : { selected, checked: selected }}
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        onPressIn={() => {
          scale.value = withSpring(0.94, SPRING);
        }}
        onPressOut={() => {
          scale.value = withSpring(1, SPRING);
        }}
        style={[styles.chip, selected && styles.chipOn]}
      >
        {selected && role === 'checkbox' ? (
          <Icon name="check" size={14} color={fg} strokeWidth={2.8} />
        ) : null}
        <Text variant="bodyStrong" color={fg} style={styles.chipText}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      height: 38,
      paddingHorizontal: 16,
      borderRadius: radius.pill,
      backgroundColor: c.primaryMist,
      borderWidth: 1.5,
      borderColor: c.line,
    },
    chipOn: { backgroundColor: c.primary, borderColor: c.primary },
    chipText: { fontSize: 14 },
  }),
);
