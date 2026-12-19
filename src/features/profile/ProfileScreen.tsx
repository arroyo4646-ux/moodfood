import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { BUDGETS, DELIVERY_APPS, DIETS } from '@/domain/catalogData';
import { useFavoritesStore } from '@/store/favoritesStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useTabBarClearance } from '@/features/tabs/tabBarInset';
import { useThemeStore, type Appearance } from '@/store/themeStore';
import { makeStyles, radius, SCREEN_PADDING, shadows, useTheme } from '@/theme';

import { Chip } from './Chip';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

const APPEARANCE_OPTIONS: { id: Appearance; label: string; icon: IconName }[] = [
  { id: 'system', label: 'Sistema', icon: 'globe' },
  { id: 'light', label: 'Claro', icon: 'sun' },
  { id: 'dark', label: 'Oscuro', icon: 'moon' },
];

export function ProfileScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomClearance = useTabBarClearance();

  const diets = usePreferencesStore((s) => s.diets);
  const budget = usePreferencesStore((s) => s.budget);
  const deliveryApps = usePreferencesStore((s) => s.deliveryApps);
  const toggleDiet = usePreferencesStore((s) => s.toggleDiet);
  const setBudget = usePreferencesStore((s) => s.setBudget);
  const toggleDeliveryApp = usePreferencesStore((s) => s.toggleDeliveryApp);
  const resetPrefs = usePreferencesStore((s) => s.reset);
  const clearFavorites = useFavoritesStore((s) => s.clear);
  const appearance = useThemeStore((s) => s.appearance);
  const setAppearance = useThemeStore((s) => s.setAppearance);

  const confirmReset = useCallback(() => {
    Alert.alert(
      'Empezar de nuevo',
      'Se restablecerán tus preferencias y se borrarán tus favoritos. No se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restablecer',
          style: 'destructive',
          onPress: () => {
            resetPrefs();
            clearFavorites();
          },
        },
      ],
    );
  }, [resetPrefs, clearFavorites]);

  const confirmOnboarding = useCallback(() => {
    Alert.alert('Rehacer el onboarding', 'Volverás a configurar tus preferencias desde el principio.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Continuar',
        onPress: () => {
          resetPrefs();
          router.replace('/');
        },
      },
    ]);
  }, [resetPrefs]);

  return (
    <ScrollView
      testID="profile-scroll"
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 12, paddingBottom: bottomClearance },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text variant="display" accessibilityRole="header">
        Perfil
      </Text>

      <Section title="Preferencias">
        <Field label="Restricciones">
          <View style={styles.chips}>
            {DIETS.map((d) => (
              <Chip
                key={d.id}
                testID={`diet-${d.id}`}
                label={d.label}
                selected={diets.includes(d.id)}
                role="checkbox"
                onPress={() => toggleDiet(d.id)}
              />
            ))}
          </View>
        </Field>

        <Field label="Presupuesto">
          <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Presupuesto">
            {BUDGETS.map((b) => (
              <Chip
                key={b.id}
                testID={`budget-${b.id}`}
                label={b.label}
                selected={budget === b.id}
                role="radio"
                onPress={() => setBudget(b.id)}
              />
            ))}
          </View>
        </Field>

        <Field label="Apps de delivery">
          <View style={styles.chips}>
            {DELIVERY_APPS.map((a) => (
              <Chip
                key={a.id}
                testID={`app-${a.id}`}
                label={a.name}
                selected={deliveryApps.includes(a.id)}
                role="checkbox"
                onPress={() => toggleDeliveryApp(a.id)}
              />
            ))}
          </View>
        </Field>
      </Section>

      <Section title="Apariencia">
        <View style={styles.segmented} accessibilityRole="radiogroup" accessibilityLabel="Apariencia">
          {APPEARANCE_OPTIONS.map((o) => {
            const selected = appearance === o.id;
            const fg = selected ? colors.onPrimary : colors.ink900;
            return (
              <Pressable
                key={o.id}
                testID={`appearance-${o.id}`}
                accessibilityRole="radio"
                accessibilityLabel={o.label}
                accessibilityState={{ selected, checked: selected }}
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setAppearance(o.id);
                }}
                style={[styles.segment, selected && styles.segmentOn]}
              >
                <Icon name={o.icon} size={16} color={fg} />
                <Text variant="bodyStrong" color={fg} style={styles.segmentText}>
                  {o.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="Datos">
        <SettingRow
          icon="undo"
          title="Rehacer el onboarding"
          onPress={confirmOnboarding}
          testID="setting-onboarding"
        />
        <SettingRow
          icon="trash"
          title="Empezar de nuevo"
          danger
          onPress={confirmReset}
          testID="setting-reset"
          last
        />
      </Section>

      <Section title="Acerca de">
        <SettingRow icon="bowl" title="Moodfood" value={`v${APP_VERSION}`} last testID="setting-about" />
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text variant="label">{title}</Text>
      {children}
    </View>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text variant="caption">{label}</Text>
      {children}
    </View>
  );
}

interface SettingRowProps {
  icon: IconName;
  title: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
  last?: boolean;
  testID: string;
}

function SettingRow({ icon, title, value, onPress, danger, last, testID }: SettingRowProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const interactive = !!onPress;
  return (
    <Pressable
      testID={testID}
      accessibilityRole={interactive ? 'button' : 'text'}
      accessibilityLabel={value ? `${title}, ${value}` : title}
      accessibilityState={{ disabled: !interactive }}
      disabled={!interactive}
      onPress={onPress}
      style={[styles.settingRow, !last && styles.settingDivider]}
    >
      <View style={styles.settingIcon}>
        <Icon name={icon} size={20} color={danger ? colors.nope : colors.ink900} />
      </View>
      <Text variant="bodyStrong" style={styles.settingTitle} color={danger ? colors.nope : undefined}>
        {title}
      </Text>
      {value ? <Text variant="caption">{value}</Text> : null}
      {interactive ? <Icon name="next" size={18} color={colors.ink300} /> : null}
    </Pressable>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bg },
    content: { paddingHorizontal: SCREEN_PADDING, paddingBottom: 24, gap: 16 },
    section: {
      backgroundColor: c.card,
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: c.line,
      padding: 16,
      gap: 14,
      ...shadows.soft,
      shadowOpacity: 0.05,
    },
    field: { gap: 8 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
    segmented: {
      flexDirection: 'row',
      backgroundColor: c.bg,
      borderRadius: radius.pill,
      borderWidth: 1.5,
      borderColor: c.line,
      padding: 3,
    },
    segment: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 40,
      borderRadius: radius.pill,
    },
    segmentOn: { backgroundColor: c.primary },
    segmentText: { fontSize: 14 },
    settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
    settingDivider: { borderBottomWidth: 1, borderBottomColor: c.line },
    settingIcon: { width: 28, alignItems: 'center' },
    settingTitle: { flex: 1, fontSize: 16 },
  }),
);
