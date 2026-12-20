import { Image } from 'expo-image';
import type { StyleProp, ImageStyle } from 'react-native';

import { GLOVO_LOGO } from '@/media/images';

type Fit = 'cover' | 'contain' | 'fill';

export interface DishPhotoProps {
  /** URL remota de la foto real del plato (servida por nuestro backend). */
  imageUrl?: string | null;
  style?: StyleProp<ImageStyle>;
  contentFit?: Fit;
  testID?: string;
  accessibilityLabel?: string;
}

/** Foto real del plato servida por el restaurante (vía catálogo remoto). */
export function DishPhoto({ imageUrl, style, contentFit = 'cover', testID, accessibilityLabel }: DishPhotoProps) {
  if (!imageUrl) return null;
  return (
    <Image
      source={{ uri: imageUrl }}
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
  /** URL remota del logo real de la marca. */
  logoUrl?: string | null;
  style?: StyleProp<ImageStyle>;
  testID?: string;
}

/** Logo real de la marca del restaurante. */
export function RestaurantLogo({ logoUrl, style, testID }: RestaurantLogoProps) {
  if (!logoUrl) return null;
  return (
    <Image
      source={{ uri: logoUrl }}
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
  /** URL remota de la portada real de la tienda. */
  coverUrl?: string | null;
  style?: StyleProp<ImageStyle>;
  testID?: string;
}

/** Portada real de la tienda en Glovo. */
export function RestaurantCover({ coverUrl, style, testID }: RestaurantCoverProps) {
  if (!coverUrl) return null;
  return (
    <Image
      source={{ uri: coverUrl }}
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
