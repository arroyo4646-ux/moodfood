import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useEntrance } from '@/features/onboarding';
import { makeStyles, SCREEN_PADDING, shadows } from '@/theme';

/** Onboarding 0/3: presentación. */
export default function WelcomeScreen() {
  const router = useRouter();
  const styles = useStyles();
  const hero = useEntrance(0);
  const cta = useEntrance(140);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Animated.View style={[styles.hero, hero]}>
          <View style={styles.mark} accessible={false}>
            <Text style={styles.markEmoji}>🍜</Text>
          </View>
          <Text variant="display" accessibilityRole="header" style={styles.title}>
            ¿Qué te apetece hoy?
          </Text>
          <Text variant="body" style={styles.subtitle}>
            Te recomendamos platos según cómo te sientes. Responde un par de preguntas y a comer.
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
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    content: {
      flex: 1,
      paddingHorizontal: SCREEN_PADDING,
      justifyContent: 'center',
      gap: 48,
    },
    hero: { alignItems: 'center', gap: 16 },
    mark: {
      width: 128,
      height: 128,
      borderRadius: 64,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
      ...shadows.soft,
    },
    markEmoji: { fontSize: 64, lineHeight: 72 },
    title: { textAlign: 'center' },
    subtitle: { textAlign: 'center' },
    cta: { width: '100%' },
  }),
);
