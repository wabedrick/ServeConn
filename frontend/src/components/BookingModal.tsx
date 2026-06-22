import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Video, MapPin, Home, Calendar, Clock, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import api from '../lib/axios';
import type { Provider } from '../hooks/useProviders';

interface BookingModalProps {
    provider: Provider;
    onClose: () => void;
}

type BookingMode = 'online_meeting' | 'physical_meeting' | 'home_visit' | 'online_consultation';

interface ModeOption {
    mode: BookingMode;
    icon: typeof Video;
    title: string;
    description: string;
    iconBg: string;
}

const BLUE_COLLAR_OPTIONS: ModeOption[] = [
    {
        mode: 'home_visit',
        icon: Home,
        title: 'Book Home Visit',
        description: 'The professional comes to your location to get the job done.',
        iconBg: 'bg-teal-100 text-teal-600',
    },
    {
        mode: 'online_consultation',
        icon: Video,
        title: 'Online Consultation',
        description: 'Discuss the job details via video call before booking.',
        iconBg: 'bg-emerald-100 text-emerald-600',
    },
];

const WHITE_COLLAR_OPTIONS: ModeOption[] = [
    {
        mode: 'online_meeting',
        icon: Video,
        title: 'Online Meeting',
        description: 'Schedule a video consultation with the professional.',
        iconBg: 'bg-amber-100 text-amber-600',
    },
    {
        mode: 'physical_meeting',
        icon: MapPin,
        title: 'Physical Meeting',
        description: 'Meet the professional face-to-face at their office.',
        iconBg: 'bg-orange-100 text-orange-600',
    },
];

export const BookingModal = ({ provider, onClose }: BookingModalProps) => {
    const navigate = useNavigate();
    const [selectedMode, setSelectedMode] = useState<BookingMode | null>(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isWhiteCollar = provider.category_type === 'white_collar' || provider.category_type === 'professional';
    const options = isWhiteCollar ? WHITE_COLLAR_OPTIONS : BLUE_COLLAR_OPTIONS;
    const categoryId = provider.categories[0]?.id;

    const handleConfirm = async () => {
        if (!selectedMode || !selectedDate || !selectedTime || !categoryId) return;

        setIsSubmitting(true);
        setError(null);

        const scheduledAt = `${selectedDate}T${selectedTime}:00`;

        try {
            const response = await api.post('/bookings', {
                provider_id: provider.id,
                service_category_id: categoryId,
                scheduled_at: scheduledAt,
                booking_mode: selectedMode,
                notes: notes || undefined,
            });

            setIsSuccess(true);

            setTimeout(() => {
                navigate(`/bookings/${response.data.data?.id || response.data.id}`);
                onClose();
            }, 1500);
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to create booking. Please try again.';
            setError(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Success state
    if (isSuccess) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
                <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center animate-fade-in-up">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
                    <p className="text-gray-500 text-sm">Redirecting to your booking details...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in-up">
                {/* Header */}
                <div className="sticky top-0 bg-white/90 backdrop-blur-sm rounded-t-3xl border-b border-gray-100 p-5 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <img
                            src={provider.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(provider.name)}&background=random&bold=true&format=svg`}
                            alt={provider.name}
                            className="w-10 h-10 rounded-xl object-cover"
                        />
                        <div>
                            <h2 className="font-bold text-gray-900">{provider.name}</h2>
                            <p className="text-xs text-gray-500">
                                {provider.categories.map(c => c.name).join(', ')}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-5 space-y-6">
                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {/* Step 1: Mode Selection */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-xs flex items-center justify-center">1</span>
                            How would you like to connect?
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {options.map((opt) => {
                                const Icon = opt.icon;
                                const isSelected = selectedMode === opt.mode;
                                return (
                                    <button
                                        key={opt.mode}
                                        onClick={() => setSelectedMode(opt.mode)}
                                        className={`group relative text-left p-4 rounded-2xl border-2 transition-all duration-200 ${isSelected
                                            ? 'border-teal-600 bg-teal-50/50 shadow-lg'
                                            : 'border-gray-100 hover:border-gray-200 hover:shadow-md'
                                            }`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl ${opt.iconBg} flex items-center justify-center mb-3`}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <h4 className="font-bold text-sm text-gray-900">{opt.title}</h4>
                                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{opt.description}</p>
                                        {isSelected && (
                                            <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-teal-600 flex items-center justify-center">
                                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Step 2: Date & Time */}
                    {selectedMode && (
                        <div className="animate-fade-in-up">
                            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-xs flex items-center justify-center">2</span>
                                Pick a date &amp; time
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1">
                                        <Calendar className="w-3 h-3" /> Date
                                    </label>
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1">
                                        <Clock className="w-3 h-3" /> Time
                                    </label>
                                    <input
                                        type="time"
                                        value={selectedTime}
                                        onChange={(e) => setSelectedTime(e.target.value)}
                                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Notes */}
                    {selectedMode && selectedDate && selectedTime && (
                        <div className="animate-fade-in-up">
                            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-xs flex items-center justify-center">3</span>
                                Additional notes <span className="text-gray-400 font-normal">(optional)</span>
                            </h3>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder={
                                    selectedMode === 'home_visit'
                                        ? 'Describe what needs to be done...'
                                        : selectedMode === 'online_consultation'
                                            ? 'What would you like to discuss?'
                                            : 'Any specific topics or concerns?'
                                }
                                rows={3}
                                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                            />
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-white/90 backdrop-blur-sm border-t border-gray-100 p-5 rounded-b-3xl">
                    <div className="flex items-center justify-between mb-3">
                        <div className="text-sm text-gray-500">
                            Rate: <span className="font-bold text-gray-900">
                                {provider.currency === 'UGX' ? 'UGX' : (provider.currency === 'USD' ? '$' : provider.currency)} {provider.hourly_rate?.toLocaleString()}/hr
                            </span>
                        </div>
                        {selectedMode && (
                            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-teal-50 text-teal-700">
                                {options.find(o => o.mode === selectedMode)?.title}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={handleConfirm}
                        disabled={!selectedMode || !selectedDate || !selectedTime || isSubmitting}
                        className="w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-600/20 hover:shadow-teal-600/40 hover:from-teal-700 hover:to-emerald-700 disabled:from-gray-100 disabled:to-gray-100 disabled:shadow-none"
                    >
                        {isSubmitting ? (
                            <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                        ) : (
                            <>Confirm Booking <ArrowRight className="w-4 h-4" /></>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
