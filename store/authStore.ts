import { create } from 'zustand';
import { setToken, clearToken } from '@/lib/api';

interface AuthState {
  user: { id: string; name: string; email: string } | null;
  profile: any | null;
  isLoading: boolean;
  setUser: (user: AuthState['user']) => void;
  setProfile: (profile: any) => void;
  login: (token: string, user: AuthState['user']) => void;
  logout: () => void;
  setLoading: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  login: (token, user) => {
    setToken(token);
    set({ user });
  },
  logout: () => {
    clearToken();
    set({ user: null, profile: null });
  },
  setLoading: (isLoading) => set({ isLoading }),
}));
