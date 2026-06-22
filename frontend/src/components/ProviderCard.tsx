import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, ArrowRight } from 'lucide-react';
import type { Provider } from '../hooks/useProviders';
import { BookingModal } from './BookingModal';

export const ProviderCard = ({ provider }: { provider: Provider }) => {
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);

    const distance = (provider as any).distance_km
        ? `${((provider as any).distance_km).toFixed(1)} km`
        : null;

    const isWhiteCollar = provider.category_type === 'white_collar' || provider.category_type === 'professional';

    return (
        <>
            <div
                onClick={() => navigate(`/providers/${provider.id}`)}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-teal-200 transition-all duration-300 overflow-hidden cursor-pointer">

                {/* Top color strip */}
                <div className={`h-1.5 ${isWhiteCollar ? 'bg-gradient-to-r from-amber-400 to-orange-400' : 'bg-gradient-to-r from-teal-400 to-emerald-400'}`} />

                <div className="p-5">
                    <div className="flex items-start gap-4">
                        <img
                            src={provider.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(provider.name)}&background=random&bold=true&format=svg`}
                            alt={provider.name}
                            className="w-14 h-14 rounded-2xl object-cover shadow-sm border border-gray-100"
                        />
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 text-base group-hover:text-teal-700 transition-colors truncate">{provider.name}</h3>
                            <div className="mt-2 flex items-center gap-3 text-xs">
                                <span className="inline-flex items-center gap-1 font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                                    <Star className="w-3 h-3 fill-current" />
                                    {provider.rating || '4.8'}
                                </span>
                                {distance && (
                                    <span className="inline-flex items-center gap-1 text-gray-500">
                                        <MapPin className="w-3 h-3" />
                                        {distance}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bio */}
                    {provider.bio && (
                        <p className="text-sm text-gray-500 mt-3 line-clamp-2 leading-relaxed">{provider.bio}</p>
                    )}

                    {/* Category tags */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                        {provider.categories.map((cat) => (
                            <span
                                key={cat.id}
                                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${isWhiteCollar
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-teal-50 text-teal-700'
                                    }`}
                            >
                                {cat.name}
                            </span>
                        ))}
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                        <div className="text-sm font-bold text-gray-900">
                            {provider.currency === 'UGX' ? 'UGX' : (provider.currency === 'USD' ? '$' : provider.currency)} {provider.hourly_rate?.toLocaleString()}
                            <span className="text-xs text-gray-500 ml-0.5">/hr</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={(e) => { e.stopPropagation(); setShowModal(true); }}
                                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-teal-700 hover:to-emerald-700 transition-all shadow-lg shadow-teal-600/15 hover:shadow-teal-600/30"
                            >
                                Book <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Booking Modal */}
            {
                showModal && (
                    <BookingModal provider={provider} onClose={() => setShowModal(false)} />
                )
            }
        </>
    );
};
