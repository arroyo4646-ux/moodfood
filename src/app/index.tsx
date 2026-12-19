import { Redirect } from 'expo-router';

import { usePreferencesStore } from '@/store/preferencesStore';

/** Puerta de entrada: onboarding la primera vez, descubrimiento después. */
export default function Index() {
  const onboarded = usePreferencesStore((s) => s.onboarded);
  return <Redirect href={onboarded ? '/(tabs)/home' : '/(onboarding)/welcome'} />;
}
