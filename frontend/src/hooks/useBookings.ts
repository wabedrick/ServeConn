import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';

export interface Booking {
    id: number;
    customer_id: number;
    provider_id: number;
    service_category_id: number;
    scheduled_at: string;
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'rejected';
    booking_mode: string;
    notes?: string;
    payment_status?: string;
    created_at: string;
    customer?: { id: number; name: string; avatar_url?: string };
    provider?: { id: number; name: string; avatar_url?: string };
    category?: { id: number; name: string };
}

export const useBookings = (status?: string) => {
    return useQuery<Booking[]>({
        queryKey: ['bookings', status],
        queryFn: async () => {
            const params = status ? { status } : {};
            const { data } = await api.get('/bookings', { params });
            return data.data || data;
        },
    });
};
