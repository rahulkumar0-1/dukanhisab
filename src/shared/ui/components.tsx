import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle, StyleProp, DimensionValue, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors as C, layout, type } from './theme';

export { colors as C } from './theme';

export function Screen({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <ScrollView contentContainerStyle={st.scroll} keyboardShouldPersistTaps="handled">
        <View style={st.content}>{children}</View>
      </ScrollView>
      {footer ? <View style={st.footer}><View style={st.content}>{footer}</View></View> : null}
    </View>
  );
}

export const Card = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[st.card, style]}>{children}</View>
);

export const Title = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => (
  <View style={st.titleRow}>
    <Text accessibilityRole="header" style={st.title}>{children}</Text>
    {right}
  </View>
);

export const Small = ({ children, color = C.textMuted, style }: { children: React.ReactNode; color?: string; style?: StyleProp<TextStyle> }) => (
  <Text style={[st.caption, { color }, style]}>{children}</Text>
);

const KPIColumns = React.createContext<2 | 4>(2);

export function KPIGrid({ children }: { children: React.ReactNode }) {
  const { width, fontScale } = useWindowDimensions();
  return (
    <KPIColumns.Provider value={width / fontScale >= 820 ? 4 : 2}>
      <View style={st.kgrid}>{children}</View>
    </KPIColumns.Provider>
  );
}

export function KPI({ value, label, color = C.text }: { value: string; label: string; color?: string }) {
  const columns = React.useContext(KPIColumns);
  return (
    <View style={[st.kpi, { flexBasis: columns === 4 ? '22%' : '46%' }]}>
      <Text style={st.kpiL}>{label}</Text>
      <Text style={[st.kpiV, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const noticeStyles = {
  r: { backgroundColor: C.dangerSubtle, color: C.danger, icon: 'alert-circle-outline' },
  y: { backgroundColor: C.warningSubtle, color: C.warning, icon: 'warning-outline' },
  g: { backgroundColor: C.successSubtle, color: C.success, icon: 'checkmark-circle-outline' },
} as const;

export function Notice({ tone, children, onPress }: { tone: 'r' | 'y' | 'g'; children: React.ReactNode; onPress?: () => void }) {
  const { backgroundColor, color, icon } = noticeStyles[tone];
  const content = (
    <>
      <View style={[st.noticeIcon, { backgroundColor }]}>
        <Ionicons name={icon} color={color} size={19} accessible={false} />
      </View>
      <Text style={[st.body, st.noticeText]}>{children}</Text>
      {onPress && <Ionicons name="chevron-forward" color={C.textMuted} size={16} accessible={false} />}
    </>
  );
  if (!onPress) return <View style={st.notice}>{content}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st.notice, pressed && { backgroundColor: C.surfaceMuted }]}>
      {content}
    </Pressable>
  );
}

export const B = ({ children }: { children: React.ReactNode }) => <Text style={{ fontWeight: '700' }}>{children}</Text>;

export function Row({ left, right, sub, onPress, rightColor, children }: { left: string; right?: string; sub?: string; onPress?: () => void; rightColor?: string; children?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} disabled={!onPress} style={({ pressed }) => [st.row, pressed && { backgroundColor: C.surfaceMuted }]}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={{ fontSize: 15, color: C.text }}>{left}</Text>
        {sub ? <Text style={{ fontSize: 13, color: C.textMuted, marginTop: 1 }}>{sub}</Text> : null}
        {children}
      </View>
      {right !== undefined ? <Text style={{ fontSize: 15, fontWeight: '600', color: rightColor ?? C.text, fontVariant: ['tabular-nums'] }}>{right}</Text> : null}
    </Pressable>
  );
}

type BtnKind = 'primary' | 'green' | 'ghost' | 'danger';
const buttonColors = {
  primary: { background: C.primary, foreground: C.onPrimary, pressed: C.primaryPressed, border: C.primary },
  green: { background: C.success, foreground: C.onPrimary, pressed: C.primaryPressed, border: C.success },
  ghost: { background: C.surface, foreground: C.primary, pressed: C.primarySubtle, border: C.inputBorder },
  danger: { background: C.dangerSubtle, foreground: C.danger, pressed: C.dangerSubtle, border: C.dangerSubtle },
};

export function Btn({ title, onPress, kind = 'primary', disabled, style, small }: { title: string; onPress: () => void; kind?: BtnKind; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean }) {
  const colors = buttonColors[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        st.btn,
        small && st.btnS,
        { backgroundColor: pressed ? colors.pressed : colors.background, borderColor: colors.border },
        disabled && st.disabled,
        style,
      ]}
    >
      <Text style={{ color: colors.foreground, fontWeight: '700', fontSize: small ? 14 : type.body, textAlign: 'center' }}>{title}</Text>
    </Pressable>
  );
}

export function Input({ style, onFocus, onBlur, ...props }: TextInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={C.textMuted}
      selectionColor={C.primary}
      {...props}
      style={[st.input, focused && st.inputFocus, style]}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
    />
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={st.label}>{label}</Text>
      <Input accessibilityLabel={label} {...props} />
    </View>
  );
}

export const Pill = ({ label, on, onPress, color = C.primary }: { label: string; on?: boolean; onPress?: () => void; color?: string }) => (
  <Pressable accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} style={({ pressed }) => [st.pill, on && { backgroundColor: color, borderColor: color }, pressed && st.pressed]} accessibilityState={{ selected: !!on }}>
    <Text style={{ color: on ? C.onPrimary : C.text, fontSize: 14, fontWeight: on ? '700' : '500' }}>{label}</Text>
  </Pressable>
);

export const Pills = ({ children }: { children: React.ReactNode }) => <View style={st.pills}>{children}</View>;

export const Meter = ({ pct, color }: { pct: number; color: string }) => (
  <View style={st.meter}>
    <View style={{ width: `${Math.max(3, Math.min(100, pct))}%` as DimensionValue, height: '100%', backgroundColor: color, borderRadius: 9 }} />
  </View>
);

export const Empty = ({ text }: { text: string }) => <Text style={{ color: C.textMuted, fontSize: 15, paddingVertical: 18, textAlign: 'center' }}>{text}</Text>;

export const Big = ({ children, color = C.success }: { children: React.ReactNode; color?: string }) => (
  <Text style={{ fontSize: 34, fontWeight: '800', color }}>{children}</Text>
);

export const HeaderBtn = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6} style={({ pressed }) => [st.headerBtn, pressed && st.pressed]}>
    <Text style={{ color: C.primary, fontWeight: '700', fontSize: 14 }}>{label}</Text>
  </Pressable>
);

export const st = StyleSheet.create({
  scroll: { paddingHorizontal: layout.horizontalPadding, paddingTop: 20, paddingBottom: 32 },
  content: { alignSelf: 'center', width: '100%', maxWidth: layout.contentWidth },
  footer: { paddingVertical: 12, paddingHorizontal: layout.horizontalPadding, borderTopWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 16, marginBottom: 16 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 4, marginBottom: 12 },
  title: { flexShrink: 1, fontSize: type.heading, fontWeight: '700', color: C.text },
  body: { fontSize: type.body, lineHeight: 22, color: C.text },
  caption: { fontSize: type.caption, lineHeight: 19 },
  kgrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  kpi: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 14, flexGrow: 1, gap: 6, minWidth: 0 },
  kpiV: { fontSize: 25, fontWeight: '700', fontVariant: ['tabular-nums'] },
  kpiL: { fontSize: type.caption, fontWeight: '600', color: C.textMuted },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, padding: 12, marginBottom: 10 },
  noticeIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  noticeText: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.border },
  btn: { borderRadius: 8, borderWidth: 1, paddingVertical: 11, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center' },
  btnS: { paddingVertical: 8, paddingHorizontal: 12, minHeight: 44 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.76 },
  headerBtn: { backgroundColor: C.primarySubtle, borderRadius: 8, paddingHorizontal: 12, minHeight: 36, justifyContent: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: C.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.inputBorder, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: C.text, backgroundColor: C.surface, minHeight: 48 },
  inputFocus: { borderColor: C.primary, shadowColor: C.primary, shadowOpacity: 0.18, shadowRadius: 3 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  pill: { borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, minHeight: 44, justifyContent: 'center' },
  meter: { height: 7, backgroundColor: C.surfaceMuted, borderRadius: 9, marginTop: 5, overflow: 'hidden' },
});
