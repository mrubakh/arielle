import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, radius } from '../theme';

type BtnProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost' | 'danger';
  big?: boolean;
  icon?: string;
  style?: ViewStyle;
  accessibilityHint?: string;
};

export function Button({ label, onPress, kind = 'primary', big, icon, style, accessibilityHint }: BtnProps) {
  const fg = kind === 'primary' ? colors.bg : kind === 'danger' ? colors.text : colors.text;
  const inner = (
    <View style={[styles.btnInner, big && styles.btnBig]}>
      {!!icon && <Text style={[styles.btnIcon, { color: fg }]}>{icon}</Text>}
      <Text style={[styles.btnText, big && { fontSize: 19 }, { color: fg }]}>{label}</Text>
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        kind === 'secondary' && styles.btnSecondary,
        kind === 'ghost' && styles.btnGhost,
        kind === 'danger' && styles.btnDanger,
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {kind === 'primary' ? (
        <LinearGradient colors={[colors.accent, colors.accentDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.grad}>
          {inner}
        </LinearGradient>
      ) : (
        inner
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipOn]}
    >
      <Text style={[styles.chipText, selected && { color: colors.bg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: radius.pill, overflow: 'hidden', minHeight: 52 },
  grad: { borderRadius: radius.pill },
  btnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, paddingHorizontal: 22, gap: 8 },
  btnBig: { paddingVertical: 20 },
  btnSecondary: { backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.line },
  btnGhost: { backgroundColor: 'transparent' },
  btnDanger: { backgroundColor: colors.danger },
  btnText: { fontSize: 17, fontWeight: '800' },
  btnIcon: { fontSize: 17, fontWeight: '800' },
  card: { backgroundColor: colors.bgCard, borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: colors.line },
  chip: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.line },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.text, fontWeight: '700', fontSize: 15 },
});
