import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DishPhoto, GlovoLogo } from '@/components/food/FoodImages';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { CATALOG_API_URL } from '@/config/api';
import { useEntrance } from '@/features/onboarding';
import { makeStyles, radius, SCREEN_PADDING, shadows, spacing } from '@/theme';

const photoUrl = (file: string) => `${CATALOG_API_URL}/media/dishes/${file}`;

/** Onboarding 0/3: presentación con fotos reales de platos de Glovo. */
export default function WelcomeScreen() {
  const router = useRouter();
  const styles = useStyles();
  const hero = useEntrance(0);
  const cta = useEntrance(140);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.hero, hero]}>
          <View style={styles.collage} testID="welcome-collage">
            <DishPhoto imageUrl={photoUrl('napule-margherita.jpg')} style={styles.photoMain} testID="welcome-photo-main" />
            <View style={styles.sideColumn}>
              <DishPhoto imageUrl={photoUrl('vicio-cheeseburger-trufada.jpg')} style={styles.photoSmall} />
              <DishPhoto imageUrl={photoUrl('sushimix-gourmet-mix.jpg')} style={styles.photoSmall} />
            </View>
          </View>

          <View style={styles.glovoBadge}>
            <View style={styles.glovoLogoBox}>
              <GlovoLogo style={styles.glovoLogo} />
            </View>
            <Text variant="caption" color="#261713" style={styles.badgeText}>
              Platos reales cerca de ti · Pide en Glovo
            </Text>
          </View>

          <Text variant="display" accessibilityRole="header" style={styles.title}>
            ¿Qué te apetece hoy?
          </Text>
          <Text variant="body" style={styles.subtitle}>
            Recomendaciones de platos reales de locales de Glovo cerca de ti según cómo te sientes. Pide en la tienda exacta.
          </Text>
        </Animated.View>
        <Animated.View style={[styles.cta, cta]}>
          <Button
            label="Empezar"
            variant="brand"
            icon="next"
            testID="welcome-start"
            onPress={() => router.push('/(onboarding)/diets')}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    content: {
      flexGrow: 1,
      paddingHorizontal: SCREEN_PADDING,
      justifyContent: 'center',
      gap: spacing.xl,
      paddingVertical: spacing.xl,
    },
    hero: { alignItems: 'center', gap: spacing.lg },
    collage: {
      width: '100%',
      height: 236,
      flexDirection: 'row',
      gap: spacing.sm,
      borderRadius: radius.lg,
      overflow: 'hidden',
      ...shadows.soft,
    },
    photoMain: { flex: 1.25, height: '100%', backgroundColor: c.primarySoft },
    sideColumn: { flex: 1, gap: spacing.sm, height: '100%' },
    photoSmall: { flex: 1, width: '100%', backgroundColor: c.primarySoft },
    glovoBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingVertical: 8,
      paddingLeft: 8,
      paddingRight: 14,
      borderRadius: radius.pill,
      backgroundColor: '#FFC244',
    },
    glovoLogoBox: {
      backgroundColor: '#FFFFFF',
      borderRadius: radius.pill,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    glovoLogo: { width: 46, height: 16 },
    badgeText: { color: '#261713', fontWeight: '600', fontSize: 12 },
    title: { textAlign: 'center' },
    subtitle: { textAlign: 'center' },
    cta: { width: '100%' },
  }),
);
