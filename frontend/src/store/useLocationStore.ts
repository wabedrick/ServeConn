import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LocationState {
    lat: number | null;
    lng: number | null;
    permission: 'prompt' | 'granted' | 'denied';
    address: string | null;
    setLocation: (lat: number, lng: number) => void;
    setPermission: (status: 'prompt' | 'granted' | 'denied') => void;
}

export const useLocationStore = create<LocationState>()(
    persist(
        (set) => ({
            lat: null,
            lng: null,
            permission: 'prompt',
            address: null,
            setLocation: (lat, lng) => set({ lat, lng, permission: 'granted' }),
            setPermission: (status) => set({ permission: status }),
        }),
        {
            name: 'servcon-location',
        }
    )
);
