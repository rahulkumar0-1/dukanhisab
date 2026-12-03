import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { demoAccount } from '../../data/api/mockAuthApi';
import { useT } from '../../data/store';
import { Btn, C, Card, Field, Notice, Small, Title } from '../../shared/ui/components';
import { type } from '../../shared/ui/theme';
import { useAuth } from './AuthProvider';

export default function SignInScreen() {
  const { busy, signIn } = useAuth();
  const t = useT();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<'invalidCredentials' | 'signInFailed' | null>(null);

  const canSubmit = !busy && email.trim() !== '' && password !== '';

  async function submit() {
    if (!canSubmit) return;
    setError(null);
    try {
      if (!(await signIn(email, password))) setError('invalidCredentials');
    } catch {
      setError('signInFailed');
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
          <View style={styles.content}>
            <View style={styles.brand}>
              <View style={styles.mark}>
                <Ionicons name="storefront-outline" size={24} color={C.onBrand} accessible={false} />
              </View>
              <View style={styles.brandText}>
                <Text accessibilityRole="header" style={styles.wordmark}>Dukan Hisab</Text>
                <Small>{t('shopTagline')}</Small>
              </View>
            </View>
            <Card style={styles.form}>
              <Title>{t('signIn')}</Title>
              <Field
                label={t('email')}
                accessibilityLabel={t('email')}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!busy}
              />
              <Field
                label={t('password')}
                accessibilityLabel={t('password')}
                value={password}
                onChangeText={setPassword}
                autoComplete="current-password"
                secureTextEntry
                returnKeyType="go"
                onSubmitEditing={submit}
                editable={!busy}
              />
              {error && <Notice tone="r"><Text accessibilityRole="alert">{t(error)}</Text></Notice>}
              <Btn title={t(busy ? 'signingIn' : 'signIn')} disabled={!canSubmit} onPress={submit} />
            </Card>
            <Small style={styles.demo}>{t('demoCredentials', demoAccount)}</Small>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  brandText: { flex: 1 },
  mark: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: C.brandDark },
  wordmark: { color: C.text, fontSize: type.display, fontWeight: '700' },
  form: { padding: 20 },
  demo: { backgroundColor: C.surfaceMuted, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
});
