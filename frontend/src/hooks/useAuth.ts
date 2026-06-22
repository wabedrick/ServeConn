import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../lib/axios';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: 'customer' | 'provider';
    phone?: string;
    avatar_url?: string;
    email_verified_at?: string | null;
    phone_verified_at?: string | null;
    provider_profile?: {
        bio?: string;
        hourly_rate?: number;
        currency?: 'USD' | 'UGX';
        experience_years?: number;
        verification_status?: string;
    };
    services?: { id: number; name: string }[];
    provider_location?: {
        address?: string;
        coordinates?: { lat: number; lng: number };
    };
}

interface AuthState {
    user: AuthUser | null;
    token: string | null;
    isAuthenticated: boolean;
    setAuth: (user: AuthUser, token: string) => void;
    clearAuth: () => void;
    updateUser: (user: Partial<AuthUser>) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
            clearAuth: () => set({ user: null, token: null, isAuthenticated: false }),
            updateUser: (partial) =>
                set((state) => ({
                    user: state.user ? { ...state.user, ...partial } : null,
                })),
        }),
        {
            name: 'servcon-auth',
        }
    )
);

// ── API helpers ──

export const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    useAuthStore.getState().setAuth(data.user, data.token);
    return data;
};

export const register = async (fields: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: 'customer' | 'provider';
    phone: string;
}) => {
    const { data } = await api.post('/auth/register', fields);
    useAuthStore.getState().setAuth(data.user, data.token);
    return data;
};

export const logout = async () => {
    try {
        await api.post('/auth/logout');
    } catch {
        // Token may already be invalid
    }
    useAuthStore.getState().clearAuth();
};

export const fetchMe = async () => {
    const { data } = await api.get('/auth/me');
    useAuthStore.getState().updateUser(data);
    return data;
};
