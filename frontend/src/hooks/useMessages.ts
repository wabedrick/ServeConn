import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/axios';

export interface Message {
    id: number;
    sender_id: number;
    content: string;
    created_at: string;
    sender: {
        id: number;
        name: string;
        avatar_url: string | null;
    };
}

export const useMessages = (bookingId: number) => {
    const queryClient = useQueryClient();

    const { data: messages, isLoading } = useQuery({
        queryKey: ['messages', bookingId],
        queryFn: async () => {
            const response = await api.get<Message[]>(`/bookings/${bookingId}/messages`);
            return response.data;
        },
        enabled: !!bookingId,
    });

    const sendMessage = useMutation({
        mutationFn: async (content: string) => {
            const response = await api.post<Message>(`/bookings/${bookingId}/messages`, { content });
            return response.data;
        },
        onSuccess: (newMessage) => {
            queryClient.setQueryData(['messages', bookingId], (old: Message[] = []) => {
                return [...old, newMessage];
            });
        },
    });

    return { messages, isLoading, sendMessage };
};
