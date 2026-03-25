import { create } from 'zustand';

interface UserProfile {
  age?: number;
  country?: string;
  experience_years?: number;
  area?: string;
  english_level?: string;
  immigration_status?: string;
  availability?: string;
  resume_base64?: string;
}

interface User {
  user_id: string;
  email: string;
  name: string;
  picture?: string;
  profile?: UserProfile;
  profile_completed: boolean;
  created_at: string;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user }),
  setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  setIsLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));
