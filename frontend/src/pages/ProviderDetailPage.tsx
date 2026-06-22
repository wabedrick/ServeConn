import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProvider, useProviderReviews } from '../hooks/useProvider';
import { BookingModal } from '../components/BookingModal';
import {
    Star, Clock,
    ChevronRight, Loader2, MessageCircle, User
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const ProviderDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { data: provider, isLoading } = useProvider(id!);
    const { data: reviewsData } = useProviderReviews(id!);
    const [showBooking, setShowBooking] = useState(false);

    const reviews = reviewsData?.data || [];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
            </div>
        );
    }

    if (!provider) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Provider not found.</p>
            </div>
        );
    }

    const isWhiteCollar = provider.category_type === 'white_collar' || provider.category_type === 'professional';
    const avgRating = provider.rating || (reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : '0');

    return (
        <div className="page-bg">
            <Navbar backTo="history" title="Provider Profile" maxWidth="md" />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                {/* Profile Card */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                    {/* Gradient Banner */}
                    <div className={`h-32 ${isWhiteCollar
                        ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                        : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                        }`} />

                    <div className="px-6 pb-6 -mt-12">
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                            <img
                                src={provider.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(provider.name)}&background=random&bold=true&size=128&format=svg`}
                                alt={provider.name}
                                className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
                            />
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-gray-900">{provider.name}</h2>
                                <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        {avgRating}
                                        <span className="text-amber-400 font-normal ml-0.5">({reviews.length})</span>
                                    </span>
                                    {provider.categories?.map((cat) => (
                                        <span key={cat.id} className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${isWhiteCollar
                                            ? 'bg-amber-50 text-amber-700'
                                            : 'bg-teal-50 text-teal-700'
                                            }`}>
                                            {cat.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {provider.currency === 'UGX' ? 'UGX' : (provider.currency === 'USD' ? '$' : provider.currency)} {provider.hourly_rate?.toLocaleString()}
                                    </div>
                                    <div className="text-xs text-gray-500">per hour</div>
                                </div>
                                <button
                                    onClick={() => setShowBooking(true)}
                                    className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-teal-600/20 hover:shadow-teal-600/40 hover:from-teal-700 hover:to-emerald-700 transition-all flex items-center gap-2"
                                >
                                    Book Now <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Bio */}
                        {provider.bio && (
                            <div className="mt-6 bg-gray-50 rounded-2xl p-5">
                                <h3 className="font-semibold text-gray-900 text-sm mb-2 flex items-center gap-2">
                                    <User className="w-4 h-4 text-gray-400" />
                                    About
                                </h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{provider.bio}</p>
                            </div>
                        )}

                        {/* Quick Info */}
                        <div className="grid grid-cols-3 gap-4 mt-6">
                            <div className="bg-gray-50 rounded-xl p-4 text-center">
                                <Star className="w-5 h-5 mx-auto mb-1.5 text-amber-500" />
                                <div className="text-lg font-bold text-gray-900">{avgRating}</div>
                                <div className="text-xs text-gray-500">Rating</div>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4 text-center">
                                <MessageCircle className="w-5 h-5 mx-auto mb-1.5 text-teal-500" />
                                <div className="text-lg font-bold text-gray-900">{reviews.length}</div>
                                <div className="text-xs text-gray-500">Reviews</div>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4 text-center">
                                <Clock className="w-5 h-5 mx-auto mb-1.5 text-emerald-500" />
                                <div className="text-lg font-bold text-gray-900">Fast</div>
                                <div className="text-xs text-gray-500">Response</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Star className="w-5 h-5 text-amber-500" />
                        Reviews ({reviews.length})
                    </h3>

                    {reviews.length === 0 ? (
                        <div className="text-center py-10">
                            <MessageCircle className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 text-sm">No reviews yet. Be the first to leave one!</p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {reviews.map((review) => (
                                <div key={review.id} className="border-b border-gray-50 pb-5 last:border-0 last:pb-0">
                                    <div className="flex items-start gap-3">
                                        <img
                                            src={review.reviewer?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.reviewer?.name || 'U')}&background=random&bold=true&format=svg`}
                                            alt={review.reviewer?.name}
                                            className="w-10 h-10 rounded-xl object-cover"
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-semibold text-gray-900 text-sm">{review.reviewer?.name}</h4>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(review.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-0.5 mt-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        className={`w-3.5 h-3.5 ${star <= review.rating
                                                            ? 'fill-amber-400 text-amber-400'
                                                            : 'text-gray-200'
                                                            }`}
                                                    />
                                                ))}
                                            </div>
                                            {review.comment && (
                                                <p className="text-gray-600 text-sm mt-2 leading-relaxed">{review.comment}</p>
                                            )}
                                            {review.booking?.category && (
                                                <span className="inline-block text-[11px] font-medium bg-gray-100 text-gray-500 px-2 py-0.5 rounded mt-2">
                                                    {review.booking.category.name}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Booking Modal */}
            {showBooking && provider && (
                <BookingModal provider={provider} onClose={() => setShowBooking(false)} />
            )}
            <Footer />
        </div>
    );
};
