import { useCallback, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { Text } from '@/components/ui/Text';
import type { Recommendation } from '@/domain/types';
import { SCREEN_PADDING, spacing, useTheme } from '@/theme';

import { HandCard } from './HandCard';
import { useHomeStyles } from './useStyles';

/** Ancho del asomo de la siguiente carta, para que se vea que hay más. */
const PEEK = 48;

export interface HandCarouselProps {
  /** Hasta 3 platos reales, ordenados de mejor a peor encaje. */
  hand: Recommendation[];
  /** Carta visible (lo controla la pantalla para saber cuándo mostrar "Otra mano"). */
  index: number;
  onIndexChange: (index: number) => void;
  onOrder: (dishId: string) => void;
}

/**
 * Carrusel horizontal de la mano: una carta por plato con snap entre cartas.
 * Sin gesture-handler: ScrollView nativo + puntos de progreso que también navegan.
 * La home lo remonta (key) cuando cambia la mano, así que siempre empieza en la carta 1.
 */
export function HandCarousel({ hand, index, onIndexChange, onOrder }: HandCarouselProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance | null>(null);

  const cardWidth = Math.max(240, width - 2 * SCREEN_PADDING - PEEK);
  const snapInterval = cardWidth + spacing.md;

  const onMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = event.nativeEvent.contentOffset.x;
      const next = Math.min(hand.length - 1, Math.max(0, Math.round(x / snapInterval)));
      onIndexChange(next);
    },
    [hand.length, snapInterval, onIndexChange],
  );

  const goTo = useCallback(
    (i: number) => {
      try {
        scrollRef.current?.scrollTo({ x: i * snapInterval, animated: true });
      } catch {
        // El scroll programático puede no estar disponible (p. ej. en tests).
      }
      onIndexChange(i);
    },
    [snapInterval, onIndexChange],
  );

  if (hand.length === 0) return null;

  const atEnd = index >= hand.length - 1;
  const remaining = hand.length - 1 - index;

  return (
    <View testID="hand-carousel">
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={snapInterval}
        decelerationRate="fast"
        style={styles.carousel}
        contentContainerStyle={[styles.carouselContent, { paddingRight: SCREEN_PADDING + PEEK }]}
        onMomentumScrollEnd={onMomentumScrollEnd}
        testID="hand-scroll"
      >
        {hand.map((rec) => (
          <HandCard key={rec.dish.id} recommendation={rec} width={cardWidth} onOrder={onOrder} />
        ))}
      </ScrollView>

      <View style={styles.dotsRow} testID="hand-dots" accessibilityLabel={`Carta ${index + 1} de ${hand.length}`}>
        {hand.map((rec, i) => (
          <Pressable
            key={rec.dish.id}
            accessibilityRole="button"
            accessibilityLabel={`Ver la carta ${i + 1} de ${hand.length}`}
            onPress={() => goTo(i)}
            hitSlop={8}
            style={styles.dotButton}
            testID={`hand-dot-${i}`}
          >
            <View style={[styles.dot, i === index && styles.dotActive]} />
          </Pressable>
        ))}
        <Text variant="caption" style={styles.handProgress}>
          {index + 1} de {hand.length}
        </Text>
      </View>

      {!atEnd ? (
        <Text variant="caption" color={colors.ink600} style={styles.handHint} testID="hand-swipe-hint">
          {`Desliza para ver ${remaining === 1 ? 'el otro plato' : `los otros ${remaining} platos`}`}
        </Text>
      ) : null}
    </View>
  );
}