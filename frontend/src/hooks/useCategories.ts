import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';

export interface Category {
    id: number;
    name: string;
    slug: string;
    type: 'blue_collar' | 'white_collar' | 'physical' | 'professional';
    icon_url: string | null;
}

export const useCategories = () => {
    return useQuery<Category>({
        queryKey: ['categories'],
        queryFn: async () => {
            const { data } = await api.get('/categories');
            return data;
        },
    });
};
