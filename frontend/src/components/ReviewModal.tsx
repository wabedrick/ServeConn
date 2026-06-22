import { useState } from 'react';
import { X, Star, Loader2 } from 'lucide-react';
import api from '../lib/axios';

interface ReviewModalProps {
    bookingId: number;
    providerName: string;
    onClose: () => void;
    onSuccess?: () => void;
}

export const ReviewModal = ({ bookingId, providerName, onClose, onSuccess }: ReviewModalProps) => {
    const [rating, setRating] = useState(0);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (rating === 0) {
            setError('Please select a rating.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await api.post(`/bookings/${bookingId}/review`, {
                rating,
                comment: comment || undefined,
            });
            onSuccess?.();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to submit review.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 animate-fade-in-up">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-gray-900">Leave a Review</h2>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <p className="text-sm text-gray-500 mb-6">
                    How was your experience with <strong className="text-gray-900">{providerName}</strong>?
                </p>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm mb-4">
                        {error}
                    </div>
                )}

                {/* Star Picker */}
                <div className="flex items-center justify-center gap-2 mb-6">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoveredRating(star)}
                            onMouseLeave={() => setHoveredRating(0)}
                            onClick={() => setRating(star)}
                            className="transition-transform hover:scale-110"
                        >
                            <Star
                                className={`w-10 h-10 transition-colors ${star <= (hoveredRating || rating)
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-gray-200 hover:text-amber-200'
                                    }`}
                            />
                        </button>
                    ))}
                </div>

                {rating > 0 && (
                    <p className="text-center text-sm font-medium text-gray-500 mb-4">
                        {rating === 1 && 'Poor'}
                        {rating === 2 && 'Fair'}
                        {rating === 3 && 'Good'}
                        {rating === 4 && 'Very Good'}
                        {rating === 5 && 'Excellent!'}
                    </p>
                )}

                {/* Comment */}
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience (optional)..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none mb-5"
                />

                <button
                    onClick={handleSubmit}
                    disabled={loading || rating === 0}
                    className="w-full py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-600/20 hover:shadow-teal-600/40 hover:from-teal-700 hover:to-emerald-700 disabled:opacity-60 disabled:from-gray-200 disabled:to-gray-200 disabled:text-gray-400 disabled:shadow-none"
                >
                    {loading ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</>
                    ) : (
                        'Submit Review'
                    )}
                </button>
            </div>
        </div>
    );
};
