import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DishArt } from '@/components/dish/DishArt';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { BUDGETS } from '@/domain/catalogData';
import type { Dish } from '@/domain/types';
import { makeStyles, radius, SCREEN_PADDING, useTheme } from '@/theme';

export interface DishDetailSheetProps {
  dish: Dish | undefined;
  onClose: () => void;
  onRemove: () => void;
}

function Meta({ icon, children }: { icon: 'clock' | 'wallet'; children: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={16} color={colors.primaryDeep} strokeWidth={2.2} />
      <Text variant="caption" color={colors.ink900} style={styles.metaText}>
        {children}
      </Text>
    </View>
  );
}

/** Detalle simple del plato en un bottom sheet modal. */
export function DishDetailSheet({ dish, onClose, onRemove }: DishDetailSheetProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const budget = dish ? BUDGETS.find((b) => b.id === dish.budget) : undefined;

  return (
    <Modal visible={!!dish} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          onPress={onClose}
        />
        {dish ? (
          <View
            style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}
            testID="dish-detail-sheet"
            accessibilityViewIsModal
          >
            <View style={styles.handle} />
            <DishArt emoji={dish.emoji} seed={dish.id} emojiSize={88} style={styles.hero} />
            <Text variant="title" style={styles.title} accessibilityRole="header">
              {dish.name}
            </Text>
            <Text variant="body" style={styles.description}>
              {dish.description}
            </Text>
            <View style={styles.metaRow}>
              <Meta icon="clock">{`${dish.minutes} min`}</Meta>
              <Meta icon="wallet">{budget ? `${budget.label} · ${budget.symbol}` : dish.budget}</Meta>
            </View>
            <Button
              label="Quitar de mi lista"
              variant="outline"
              icon="trash"
              onPress={onRemove}
              testID="dish-detail-remove"
            />
            <Button label="Cerrar" variant="ink" onPress={onClose} />
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    overlay: { flex: 1, justifyContent: 'flex-end' },
    backdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(20, 8, 6, 0.5)',
    },
    sheet: {
      backgroundColor: c.card,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      paddingHorizontal: SCREEN_PADDING,
      paddingTop: 10,
      gap: 12,
    },
    handle: {
      alignSelf: 'center',
      width: 40,
      height: 5,
      borderRadius: 3,
      backgroundColor: c.ink300,
      marginBottom: 4,
    },
    hero: { width: '100%', height: 160, borderRadius: radius.md },
    title: { marginTop: 2 },
    description: { color: c.ink600 },
    metaRow: { flexDirection: 'row', gap: 16, marginBottom: 4 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    metaText: { fontWeight: '600' },
  }),
);
