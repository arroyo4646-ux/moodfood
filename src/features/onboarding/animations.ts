import { useEffect, useRef } from 'react';
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

/** Fade + slide up de entrada (respetando la preferencia de reducir movimiento). */
export function useEntrance(delay = 0) {
  const reduce = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration: reduce ? 0 : 460 }));
  }, [delay, progress, reduce]);

  return useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 24 }],
  }));
}

/** Entrada escalonada por tarjeta + spring ligero al seleccionar/deseleccionar. */
export function useTileAnimation(index: number, active: boolean) {
  const reduce = useReducedMotion();
  const entrance = useSharedValue(0);
  const scale = useSharedValue(1);
  const prevActive = useRef(active);

  useEffect(() => {
    entrance.value = withDelay(index * 60, withTiming(1, { duration: reduce ? 0 : 380 }));
  }, [entrance, index, reduce]);

  useEffect(() => {
    if (prevActive.current === active) return;
    prevActive.current = active;
    scale.value = withSequence(
      withSpring(active ? 1.05 : 0.96, { damping: 14, stiffness: 240 }),
      withSpring(1, { damping: 14, stiffness: 240 }),
    );
  }, [active, scale]);

  return useAnimatedStyle(() => ({
    opacity: entrance.value,
    transform: [{ translateY: (1 - entrance.value) * 18 }, { scale: scale.value }],
  }));
}
