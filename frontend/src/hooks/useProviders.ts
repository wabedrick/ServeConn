import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';

export interface Provider {
    id: number;
    name: string;
    avatar_url: string;
    bio: string;
    experience_years: number;
    hourly_rate: number;
    currency?: string;
    phone_number?: string | null;
    location: {
        address: string;
        distance_meters: number;
    };
    categories: {
        id: number;
        name: string;
        slug: string;
        type: string;
    }[];
    category_type: 'blue_collar' | 'white_collar' | 'physical' | 'professional';
    rating: number;
}

interface SearchParams {
    lat: number | null;
    lng: number | null;
    radius?: number;
    category_id?: number | null;
    hourly_rate?: number;
    phone_number?: string | null;
    categories?: { id: number; name: string }[];
}

export const useProviders = ({ lat, lng, radius = 50000, category_id }: SearchParams) => {
    return useQuery({
        queryKey: ['providers', lat, lng, radius, category_id],
        queryFn: async () => {
            if (!lat || !lng) return [];
            const { data } = await api.get('/providers', {
                params: { lat, lng, radius, category_id },
            });
            console.log('[useProviders] Response:', data);

            // Should be wrapped in 'data' by Laravel Resource
            if (data && data.data) {
                return data.data as Provider[];
            }
            // Fallback if structure is different (e.g. just array)
            if (Array.isArray(data)) {
                return data as Provider[];
            }

            console.warn('[useProviders] Unexpected response format:', data);
            return [];
        },
        enabled: !!lat && !!lng, // Only fetch if location is available
    });
};
