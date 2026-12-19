import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { makeStyles, radius } from '@/theme';

export interface SelectionHintProps {
  /** Parte en negrita. */
  strong: string;
  /** Resto del texto. */
  rest?: string;
  testID?: string;
}

/** Píldora de ayuda (fondo primarySoft) bajo la selección. */
export function SelectionHint({ strong, rest, testID }: SelectionHintProps) {
  const styles = useStyles();
  return (
    <View style={styles.pill} testID={testID} accessibilityLiveRegion="polite">
      <Text variant="caption">
        <Text variant="caption" style={styles.strong}>
          {strong}
        </Text>
        {rest ? ` · ${rest}` : ''}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    pill: {
      backgroundColor: c.primarySoft,
      borderRadius: radius.pill,
      paddingVertical: 10,
      paddingHorizontal: 16,
    },
    strong: { color: c.ink900, fontWeight: '600' },
  }),
);
