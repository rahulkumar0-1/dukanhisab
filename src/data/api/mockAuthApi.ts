import AsyncStorage from '@react-native-async-storage/async-storage';

export const demoAccount = {
  email: 'demo@dukanhisab.app',
  password: 'dukan123',
} as const;

const SESSION_KEY = 'dukan-hisab.session.v1';
const SESSION_VALUE = 'demo';

export interface Session {
  email: string;
}

export const mockAuthApi = {
  async getSession(): Promise<Session | null> {
    const saved = await AsyncStorage.getItem(SESSION_KEY);
    return saved === SESSION_VALUE ? { email: demoAccount.email } : null;
  },

  async signIn(email: string, password: string): Promise<Session | null> {
    if (email.trim().toLowerCase() !== demoAccount.email || password !== demoAccount.password) {
      return null;
    }
    await AsyncStorage.setItem(SESSION_KEY, SESSION_VALUE);
    return { email: demoAccount.email };
  },

  async signOut(): Promise<void> {
    await AsyncStorage.removeItem(SESSION_KEY);
  },
};
