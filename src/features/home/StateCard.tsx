import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useHomeStyles } from './useStyles';

export interface StateCardAction {
  label: string;
  icon?: IconName;
  onPress: () => void;
}

export interface StateCardProps {
  icon: IconName;
  title: string;
  body: string;
  action?: StateCardAction;
  testID?: string;
}

/** Tarjeta de estado (permisos, errores, sin tiendas): icono, mensaje y una sola acción. */
export function StateCard({ icon, title, body, action, testID }: StateCardProps) {
  const styles = useHomeStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.stateCard} testID={testID}>
      <View style={styles.stateIcon}>
        <Icon name={icon} size={34} color={colors.primaryDeep} strokeWidth={2} />
      </View>
      <Text variant="heading" style={styles.stateTitle} accessibilityRole="header">
        {title}
      </Text>
      <Text variant="body" color={colors.ink600} style={styles.stateBody}>
        {body}
      </Text>
      {action ? (
        <Button
          label={action.label}
          variant="brand"
          icon={action.icon}
          onPress={action.onPress}
          testID={testID ? `${testID}-action` : undefined}
        />
      ) : null}
    </View>
  );
}