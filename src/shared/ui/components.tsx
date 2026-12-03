import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle, StyleProp, DimensionValue } from 'react-native';

/** Khata red, paper white, turmeric for what matters, leaf green only for money gained. */
export const C = {
  red: '#b3202a',
  redDark: '#8d1820',
  tur: '#f2b705',
  leaf: '#1d7a4b',
  ink: '#1d1416',
  mut: '#6b5b5e',
  soft: '#f6f1ef',
  line: '#e4dad8',
  bg: '#ffffff',
  redBg: '#fde8e8',
  yelBg: '#fff3cc',
  grnBg: '#e3f4ea',
  amber: '#c27c00',
};

export function Screen({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? <View style={st.footer}>{footer}</View> : null}
    </View>
  );
}

export const Card = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[st.card, style]}>{children}</View>
);

export const Title = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => (
  <View style={st.titleRow}>
    <Text style={st.title}>{children}</Text>
    {right}
  </View>
);

export const Small = ({ children, color = C.mut, style }: { children: React.ReactNode; color?: string; style?: any }) => (
  <Text style={[{ fontSize: 13, color }, style]}>{children}</Text>
);

export const KPIGrid = ({ children }: { children: React.ReactNode }) => <View style={st.kgrid}>{children}</View>;

export const KPI = ({ value, label, color = C.ink }: { value: string; label: string; color?: string }) => (
  <View style={st.kpi}>
    <Text style={[st.kpiV, { color }]} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </Text>
    <Text style={st.kpiL}>{label}</Text>
  </View>
);

export function Notice({ tone, children, onPress }: { tone: 'r' | 'y' | 'g'; children: React.ReactNode; onPress?: () => void }) {
  const bg = tone === 'r' ? C.redBg : tone === 'y' ? C.yelBg : C.grnBg;
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [st.notice, { backgroundColor: bg, opacity: pressed ? 0.7 : 1 }]}>
      <Text style={{ fontSize: 15, color: C.ink, lineHeight: 21 }}>{children}</Text>
    </Pressable>
  );
}

export const B = ({ children }: { children: React.ReactNode }) => <Text style={{ fontWeight: '700' }}>{children}</Text>;

export function Row({ left, right, sub, onPress, rightColor, children }: { left: string; right?: string; sub?: string; onPress?: () => void; rightColor?: string; children?: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [st.row, pressed && { backgroundColor: C.soft }]}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={{ fontSize: 15, color: C.ink }}>{left}</Text>
        {sub ? <Text style={{ fontSize: 13, color: C.mut, marginTop: 1 }}>{sub}</Text> : null}
        {children}
      </View>
      {right !== undefined ? <Text style={{ fontSize: 15, fontWeight: '600', color: rightColor ?? C.ink, fontVariant: ['tabular-nums'] }}>{right}</Text> : null}
    </Pressable>
  );
}

type BtnKind = 'primary' | 'green' | 'ghost' | 'danger';
export function Btn({ title, onPress, kind = 'primary', disabled, style, small }: { title: string; onPress: () => void; kind?: BtnKind; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean }) {
  const bg = kind === 'primary' ? C.red : kind === 'green' ? C.leaf : kind === 'danger' ? C.redBg : C.soft;
  const fg = kind === 'primary' || kind === 'green' ? '#fff' : kind === 'danger' ? C.red : C.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [small ? st.btnS : st.btn, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, style]}
    >
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 14 : 16, textAlign: 'center' }}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={st.label}>{label}</Text>
      <TextInput placeholderTextColor="#a8999b" style={[st.input, style]} {...props} />
    </View>
  );
}

export const Pill = ({ label, on, onPress, color = C.leaf }: { label: string; on?: boolean; onPress?: () => void; color?: string }) => (
  <Pressable onPress={onPress} style={[st.pill, on && { backgroundColor: color, borderColor: color }]} accessibilityState={{ selected: !!on }}>
    <Text style={{ color: on ? '#fff' : C.ink, fontSize: 14, fontWeight: on ? '700' : '400' }}>{label}</Text>
  </Pressable>
);

export const Pills = ({ children }: { children: React.ReactNode }) => <View style={st.pills}>{children}</View>;

export const Meter = ({ pct, color }: { pct: number; color: string }) => (
  <View style={st.meter}>
    <View style={{ width: `${Math.max(3, Math.min(100, pct))}%` as DimensionValue, height: '100%', backgroundColor: color, borderRadius: 9 }} />
  </View>
);

export const Empty = ({ text }: { text: string }) => <Text style={{ color: C.mut, fontSize: 15, paddingVertical: 18, textAlign: 'center' }}>{text}</Text>;

export const Big = ({ children, color = C.leaf }: { children: React.ReactNode; color?: string }) => (
  <Text style={{ fontSize: 34, fontWeight: '800', color }}>{children}</Text>
);

export const HeaderBtn = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable onPress={onPress} hitSlop={10} style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>{label}</Text>
  </Pressable>
);

export const st = StyleSheet.create({
  footer: { padding: 12, borderTopWidth: 1, borderColor: C.line, backgroundColor: C.bg },
  card: { backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 14, marginBottom: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 8 },
  title: { fontSize: 19, fontWeight: '800', color: C.ink },
  kgrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  kpi: { backgroundColor: C.soft, borderRadius: 12, padding: 10, flexGrow: 1, flexBasis: '46%' },
  kpiV: { fontSize: 22, fontWeight: '800' },
  kpiL: { fontSize: 13, color: C.mut },
  notice: { borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: C.line },
  btn: { borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center' },
  btnS: { borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12, minHeight: 36, justifyContent: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: C.ink, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: C.ink, backgroundColor: '#fff', minHeight: 46 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  pill: { borderWidth: 1, borderColor: C.line, backgroundColor: C.soft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, minHeight: 38, justifyContent: 'center' },
  meter: { height: 7, backgroundColor: '#eee', borderRadius: 9, marginTop: 5, overflow: 'hidden' },
});
