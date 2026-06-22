import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import type { Provider } from './useProviders';

interface Review {
    id: number;
    rating: number;
    comment: string | null;
    created_at: string;
    reviewer: {
        id: number;
        name: string;
        avatar_url: string | null;
    };
    booking?: {
        id: number;
        category?: { id: number; name: string };
    };
}

export type { Review };

export const useProvider = (id: string | number) => {
    return useQuery<Provider>({
        queryKey: ['provider', id],
        queryFn: async () => {
            const { data } = await api.get(`/providers/${id}`);
            return data.data || data;
        },
        enabled: !!id,
    });
};

export const useProviderReviews = (providerId: string | number) => {
    return useQuery<{ data: Review[] }>({
        queryKey: ['reviews', providerId],
        queryFn: async () => {
            const { data } = await api.get(`/providers/${providerId}/reviews`);
            return data;
        },
        enabled: !!providerId,
    });
};
