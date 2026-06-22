import { useCategories, type Category } from '../hooks/useCategories';
import clsx from 'clsx';
import { Layers, Wrench, Briefcase } from 'lucide-react';

interface SidebarProps {
    selectedCategory: number | null;
    onSelectCategory: (id: number | null) => void;
}

export const Sidebar = ({ selectedCategory, onSelectCategory }: SidebarProps) => {
    const { data: categories, isLoading } = useCategories();

    const blueCollar = (categories as Category[])?.filter(
        (c) => c.type === 'blue_collar' || c.type === 'physical'
    ) ?? [];
    const whiteCollar = (categories as Category[])?.filter(
        (c) => c.type === 'white_collar' || c.type === 'professional'
    ) ?? [];

    const CategoryButton = ({ category }: { category: Category }) => (
        <button
            onClick={() => onSelectCategory(category.id)}
            className={clsx(
                'w-full text-left px-3 py-2 rounded-xl text-sm transition-all',
                selectedCategory === category.id
                    ? 'bg-teal-50 text-teal-700 font-semibold shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            )}
        >
            {category.name}
        </button>
    );

    return (
        <aside className="w-full bg-white p-5 rounded-2xl border border-gray-100 shadow-sm h-fit sticky top-20">
            <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-gray-400" />
                Categories
            </h2>

            <div className="space-y-1 mb-6">
                <button
                    onClick={() => onSelectCategory(null)}
                    className={clsx(
                        'w-full text-left px-3 py-2 rounded-xl text-sm transition-all',
                        selectedCategory === null
                            ? 'bg-teal-50 text-teal-700 font-semibold shadow-sm'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )}
                >
                    All Services
                </button>
            </div>

            {isLoading && (
                <div className="space-y-2 animate-pulse">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="h-9 bg-gray-100 rounded-xl" />
                    ))}
                </div>
            )}

            {blueCollar.length > 0 && (
                <div className="mb-5">
                    <div className="flex items-center gap-1.5 px-1 mb-2">
                        <Wrench className="w-3 h-3 text-teal-500" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Trade</span>
                    </div>
                    <div className="space-y-0.5">
                        {blueCollar.map((cat) => (
                            <CategoryButton key={cat.id} category={cat} />
                        ))}
                    </div>
                </div>
            )}

            {whiteCollar.length > 0 && (
                <div>
                    <div className="flex items-center gap-1.5 px-1 mb-2">
                        <Briefcase className="w-3 h-3 text-amber-500" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Professional</span>
                    </div>
                    <div className="space-y-0.5">
                        {whiteCollar.map((cat) => (
                            <CategoryButton key={cat.id} category={cat} />
                        ))}
                    </div>
                </div>
            )}
        </aside>
    );
};
