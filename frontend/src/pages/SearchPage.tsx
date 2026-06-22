import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { ProviderGrid } from '../components/ProviderGrid';
import { LocationRequest } from '../components/LocationRequest';
import { SlidersHorizontal, X } from 'lucide-react';
import { useCategories, type Category } from '../hooks/useCategories';
import { Navbar } from '../components/Navbar';

export const SearchPage = () => {
    const [searchParams] = useSearchParams();
    const initialCategory = searchParams.get('category');

    const [selectedCategory, setSelectedCategory] = useState<number | null>(
        initialCategory ? Number(initialCategory) : null
    );
    const [showMobileSidebar, setShowMobileSidebar] = useState(false);

    const { data: categories } = useCategories();

    useEffect(() => {
        const cat = searchParams.get('category');
        if (cat) setSelectedCategory(Number(cat));
    }, [searchParams]);

    const selectedName = selectedCategory
        ? (categories as Category[])?.find((c) => c.id === selectedCategory)?.name
        : null;

    return (
        <div className="page-bg">
            <Navbar
                backTo="/"
                title="Find Providers"
                rightSlot={
                    <button
                        onClick={() => setShowMobileSidebar(!showMobileSidebar)}
                        className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors text-white/70"
                    >
                        <SlidersHorizontal className="w-5 h-5" />
                    </button>
                }
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <LocationRequest />

                <div className="flex gap-8">
                    {/* Desktop Sidebar */}
                    <div className="hidden md:block w-64 flex-shrink-0">
                        <Sidebar
                            selectedCategory={selectedCategory}
                            onSelectCategory={setSelectedCategory}
                        />
                    </div>

                    {/* Mobile Sidebar Overlay */}
                    {showMobileSidebar && (
                        <div className="fixed inset-0 z-40 md:hidden">
                            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowMobileSidebar(false)} />
                            <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl p-4 overflow-y-auto animate-slide-in-left">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="font-bold text-gray-900">Filters</h2>
                                    <button onClick={() => setShowMobileSidebar(false)} className="p-1 rounded-lg hover:bg-gray-100">
                                        <X className="w-5 h-5 text-gray-500" />
                                    </button>
                                </div>
                                <Sidebar
                                    selectedCategory={selectedCategory}
                                    onSelectCategory={(id) => {
                                        setSelectedCategory(id);
                                        setShowMobileSidebar(false);
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                        <div className="mb-6">
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                {selectedName || 'All Service Providers'}
                            </h1>
                            <p className="text-gray-500 mt-1">
                                {selectedName
                                    ? `Showing ${selectedName} professionals near you`
                                    : 'Browse all available professionals in your area'
                                }
                            </p>
                        </div>
                        <ProviderGrid category_id={selectedCategory} />
                    </div>
                </div>
            </div>
        </div>
    );
};
