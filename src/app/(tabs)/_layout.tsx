import { Tabs } from 'expo-router/js-tabs';

import { FloatingTabBar } from '@/features/tabs/FloatingTabBar';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="home" options={{ title: 'Descubrir' }} />
      <Tabs.Screen name="list" options={{ title: 'Mi lista' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
