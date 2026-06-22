import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/axios';

export interface AppNotification {
    id: number;
    type: string;
    title: string;
    body: string;
    data: Record<string, any> | null;
    read_at: string | null;
    created_at: string;
}

export const useNotifications = () => {
    const queryClient = useQueryClient();

    const { data: notifications, isLoading, isError, error, refetch } = useQuery<AppNotification[]>({
        queryKey: ['notifications'],
        queryFn: async () => {
            const { data } = await api.get('/notifications');
            console.log('Notifications API Response:', data);
            return data.data; // paginated response
        },
        refetchInterval: 10_000, // poll every 10s
    });

    const { data: unreadData } = useQuery<{ unread_count: number }>({
        queryKey: ['notifications', 'unread-count'],
        queryFn: async () => {
            const { data } = await api.get('/notifications/unread-count');
            return data;
        },
        refetchInterval: 15_000, // poll every 15s
    });

    const markRead = useMutation({
        mutationFn: async (id: number) => {
            await api.patch(`/notifications/${id}/read`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const markAllRead = useMutation({
        mutationFn: async () => {
            await api.post('/notifications/read-all');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    return {
        notifications: notifications ?? [],
        unreadCount: unreadData?.unread_count ?? 0,
        isLoading,
        isError, // Exported
        error,   // Exported
        refetch, // Exported
        markRead,
        markAllRead,
    };
};
