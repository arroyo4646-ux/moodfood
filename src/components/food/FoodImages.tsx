import { Image } from 'expo-image';
import type { StyleProp, ImageStyle } from 'react-native';

import { DISH_PHOTOS, GLOVO_LOGO, RESTAURANT_COVERS, RESTAURANT_LOGOS } from '@/media/images';

type Fit = 'cover' | 'contain' | 'fill';

export interface DishPhotoProps {
  dishId: string;
  style?: StyleProp<ImageStyle>;
  contentFit?: Fit;
  testID?: string;
  accessibilityLabel?: string;
}

/** Foto real del plato servido por el restaurante (asset local descargado de Glovo). */
export function DishPhoto({ dishId, style, contentFit = 'cover', testID, accessibilityLabel }: DishPhotoProps) {
  const source = DISH_PHOTOS[dishId];
  if (!source) return null;
  return (
    <Image
      source={source}
      style={style}
      contentFit={contentFit}
      transition={180}
      cachePolicy="memory-disk"
      testID={testID}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityIgnoresInvertColors
    />
  );
}

export interface RestaurantLogoProps {
  restaurantId: string;
  style?: StyleProp<ImageStyle>;
  testID?: string;
}

/** Logo real de la marca del restaurante. */
export function RestaurantLogo({ restaurantId, style, testID }: RestaurantLogoProps) {
  const source = RESTAURANT_LOGOS[restaurantId];
  if (!source) return null;
  return (
    <Image
      source={source}
      style={style}
      contentFit="contain"
      transition={120}
      cachePolicy="memory-disk"
      testID={testID}
      accessibilityIgnoresInvertColors
    />
  );
}

export interface RestaurantCoverProps {
  restaurantId: string;
  style?: StyleProp<ImageStyle>;
  testID?: string;
}

/** Portada real de la tienda en Glovo. */
export function RestaurantCover({ restaurantId, style, testID }: RestaurantCoverProps) {
  const source = RESTAURANT_COVERS[restaurantId];
  if (!source) return null;
  return (
    <Image
      source={source}
      style={style}
      contentFit="cover"
      transition={180}
      cachePolicy="memory-disk"
      testID={testID}
      accessibilityIgnoresInvertColors
    />
  );
}

export interface GlovoLogoProps {
  style?: StyleProp<ImageStyle>;
  testID?: string;
}

/** Logo oficial de Glovo (PNG local). */
export function GlovoLogo({ style, testID = 'glovo-logo' }: GlovoLogoProps) {
  return (
    <Image
      source={GLOVO_LOGO}
      style={style}
      contentFit="contain"
      cachePolicy="memory-disk"
      testID={testID}
      accessibilityIgnoresInvertColors
    />
  );
}
