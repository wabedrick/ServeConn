import { ProviderCard } from './ProviderCard';
import { useProviders } from '../hooks/useProviders';
import { useLocationStore } from '../store/useLocationStore';
import { Loader2 } from 'lucide-react';
import { ErrorBanner } from './ui/ErrorBanner';
import { EmptyState } from './ui/EmptyState';

interface NumberFilter {
    category_id?: number | null;
}

export const ProviderGrid = ({ category_id }: NumberFilter) => {
    const { lat, lng } = useLocationStore();

    const { data: providers, isLoading, isError } = useProviders({
        lat,
        lng,
        category_id,
        radius: 50000 // 50km
    });

    if (!lat || !lng) {
        return (
            <ErrorBanner
                title="Location Access Required"
                message="We need your location to find the best providers near you. Please enable location services."
                className="my-10 bg-yellow-50 border-yellow-100 text-yellow-700"
            />
        );
    }

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
            </div>
        );
    }

    if (isError) {
        return (
            <ErrorBanner
                title="Connection Error"
                message="Failed to load providers. Please check your internet connection and try again."
                className="my-10"
            />
        );
    }

    if (!providers || providers.length === 0) {
        return (
            <EmptyState
                title="No Providers Found"
                description="We couldn't find any professionals matching your criteria in this area. Try searching for a different service or increasing your search radius."
                className="my-10"
            />
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {providers.map(provider => (
                <ProviderCard key={provider.id} provider={provider} />
            ))}
        </div>
    );
};
