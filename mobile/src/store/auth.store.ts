import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthUser } from '../types';
import * as authApi from '../api/auth.api';

const TOKEN_KEY = '@auth/token';
const USER_KEY = '@auth/user';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  token: string | null;
  user: AuthUser | null;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  token: null,
  user: null,

  hydrate: async () => {
    try {
      const [token, userRaw] = await Promise.all([
        AsyncStorage.getItem(TOKEN_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);
      if (token && userRaw) {
        set({
          token,
          user: JSON.parse(userRaw) as AuthUser,
          status: 'authenticated',
        });
      } else {
        set({ status: 'unauthenticated' });
      }
    } catch {
      set({ status: 'unauthenticated' });
    }
  },

  login: async (email, password) => {
    const res = await authApi.login(email, password);
    await persistSession(res.accessToken, res.user);
    set({ token: res.accessToken, user: res.user, status: 'authenticated' });
  },

  register: async (email, name, password) => {
    const res = await authApi.register(email, name, password);
    await persistSession(res.accessToken, res.user);
    set({ token: res.accessToken, user: res.user, status: 'authenticated' });
  },

  logout: async () => {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    set({ token: null, user: null, status: 'unauthenticated' });
  },
}));

async function persistSession(token: string, user: AuthUser): Promise<void> {
  await AsyncStorage.multiSet([
    [TOKEN_KEY, token],
    [USER_KEY, JSON.stringify(user)],
  ]);
}
