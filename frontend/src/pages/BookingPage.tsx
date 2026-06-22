import { useParams } from 'react-router-dom';
import { ChatWindow } from '../components/ChatWindow';
import { VideoCall } from '../components/VideoCall';
import { ReviewModal } from '../components/ReviewModal';
import { useState, useEffect } from 'react';
import { Video, Star, Loader2, Calendar, Clock, User as UserIcon, CheckCircle, XCircle, Phone, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../hooks/useAuth';
import api from '../lib/axios';
import { Navbar } from '../components/Navbar';
import { PaymentButton } from '../components/PaymentButton';

interface BookingData {
    id: number;
    customer_id: number;
    provider_id: number;
    status: string;
    booking_mode: string;
    scheduled_at: string;
    notes: string | null;
    payment_status: string;
    customer?: { id: number; name: string; avatar_url?: string; email?: string; phone?: string };
    provider?: { id: number; name: string; avatar_url?: string; email?: string; phone?: string };
    category?: { id: number; name: string };
}

export const BookingPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const bookingId = Number(id);
    const currentUserId = user?.id || 0;

    const [booking, setBooking] = useState<BookingData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [showReview, setShowReview] = useState(false);

    useEffect(() => {
        const fetchBooking = async () => {
            try {
                const { data } = await api.get(`/bookings/${bookingId}`);
                setBooking(data.data || data);
            } catch {
                // Booking not found or unauthorized
            } finally {
                setLoading(false);
            }
        };
        if (bookingId) fetchBooking();
    }, [bookingId]);

    const bookingMode = booking?.booking_mode || 'home_visit';
    const isOnlineMode = bookingMode === 'online_meeting' || bookingMode === 'online_consultation';

    const modeLabel: Record<string, string> = {
        online_meeting: 'Online Meeting',
        physical_meeting: 'Physical Meeting',
        home_visit: 'Home Visit',
        online_consultation: 'Online Consultation',
    };

    const statusColor: Record<string, string> = {
        pending: 'bg-amber-100 text-amber-700',
        confirmed: 'bg-emerald-100 text-emerald-700',
        completed: 'bg-blue-100 text-blue-700',
        cancelled: 'bg-red-100 text-red-700',
    };

    // Determine who the "other person" is
    const isCustomer = currentUserId === booking?.customer_id;
    const otherPerson = isCustomer ? booking?.provider : booking?.customer;

    // Use Number() to ensure type safety (API might return string ID)
    const isProvider = Number(currentUserId) === Number(booking?.provider_id);

    const [updating, setUpdating] = useState(false);

    const handleUpdateStatus = async (newStatus: string) => {
        if (!booking) return;
        setUpdating(true);
        try {
            await api.patch(`/bookings/${booking.id}/status`, { status: newStatus });
            // Refresh booking data
            setBooking(prev => prev ? { ...prev, status: newStatus } : null);
        } catch (error) {
            console.error('Failed to update status', error);
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-500 mb-4">Booking not found or access denied.</p>
                    <button onClick={() => navigate('/bookings')} className="text-teal-600 font-semibold hover:underline">
                        View My Bookings
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="page-bg">
            <Navbar backTo="/bookings" title={`Booking #${bookingId}`} maxWidth="md" />

            <div className="max-w-4xl mx-auto p-4 sm:p-6">
                {/* Video Call Overlay */}
                {isVideoOpen && (
                    <VideoCall
                        bookingId={bookingId}
                        onClose={() => setIsVideoOpen(false)}
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Main content: Chat */}
                    <div className="md:col-span-2">
                        <ChatWindow bookingId={bookingId} currentUserId={currentUserId} />
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4">
                        {/* Booking Info */}
                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                            <h2 className="font-bold text-gray-900 mb-3">Booking Details</h2>
                            <div className="space-y-2.5 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Status</span>
                                    <span className={`font-semibold px-2 py-0.5 rounded-full text-xs ${statusColor[booking.status] || 'bg-gray-100 text-gray-700'}`}>
                                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Type</span>
                                    <span className="font-medium text-gray-900">{modeLabel[bookingMode]}</span>
                                </div>
                                {booking.scheduled_at && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Date</span>
                                        <span className="font-medium text-gray-900">
                                            {new Date(booking.scheduled_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                )}
                                {booking.scheduled_at && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-500 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Time</span>
                                        <span className="font-medium text-gray-900">
                                            {new Date(booking.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                )}
                                {booking.category && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Service</span>
                                        <span className="font-medium text-gray-900">{booking.category.name}</span>
                                    </div>
                                )}
                                {booking.payment_status && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Payment</span>
                                        <span className={`font-semibold ${booking.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                            {booking.payment_status.charAt(0).toUpperCase() + booking.payment_status.slice(1)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Other Person */}
                        {otherPerson && (
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                                <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                    <div className="bg-teal-100 p-1.5 rounded-lg">
                                        <UserIcon className="w-4 h-4 text-teal-600" />
                                    </div>
                                    {isCustomer ? 'Your Provider' : 'Customer'}
                                </h2>
                                <div className="flex items-center gap-3 mb-4">
                                    {otherPerson.avatar_url ? (
                                        <img
                                            src={otherPerson.avatar_url}
                                            alt={otherPerson.name}
                                            className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold border-2 border-white shadow-sm">
                                            {otherPerson.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                    <div>
                                        <div className="font-bold text-gray-900">{otherPerson.name}</div>
                                        <div className="text-xs text-gray-500">
                                            {isCustomer ? 'Service Provider' : 'Service Client'}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    {(booking.customer?.phone || booking.provider?.phone) && (
                                        <a
                                            href={`tel:${isCustomer ? booking.provider?.phone : booking.customer?.phone}`}
                                            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors border ${!(isCustomer ? booking.provider?.phone : booking.customer?.phone)
                                                ? 'bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed'
                                                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-900'
                                                }`}
                                            onClick={(e) => {
                                                if (!(isCustomer ? booking.provider?.phone : booking.customer?.phone)) {
                                                    e.preventDefault();
                                                }
                                            }}
                                        >
                                            <Phone className="w-4 h-4" />
                                            Call
                                        </a>
                                    )}

                                    {(booking.customer?.email || booking.provider?.email) && (
                                        <a
                                            href={`mailto:${isCustomer ? booking.provider?.email : booking.customer?.email}`}
                                            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors border ${!(isCustomer ? booking.provider?.email : booking.customer?.email)
                                                ? 'bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed'
                                                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-900'
                                                }`}
                                            onClick={(e) => {
                                                if (!(isCustomer ? booking.provider?.email : booking.customer?.email)) {
                                                    e.preventDefault();
                                                }
                                            }}
                                        >
                                            <Mail className="w-4 h-4" />
                                            Email
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Action buttons */}
                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                            <h2 className="font-bold text-gray-900 text-sm mb-2">Actions</h2>

                            {/* Provider Actions for Pending Booking */}
                            {isProvider && booking.status === 'pending' && (
                                <div className="grid grid-cols-2 gap-2 pb-3 border-b border-gray-100 mb-3">
                                    <button
                                        onClick={() => handleUpdateStatus('confirmed')}
                                        disabled={updating}
                                        className="col-span-1 bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors flex justify-center items-center gap-1"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        Accept
                                    </button>
                                    <button
                                        onClick={() => handleUpdateStatus('cancelled')}
                                        disabled={updating}
                                        className="col-span-1 bg-red-100 text-red-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-200 transition-colors flex justify-center items-center gap-1"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Decline
                                    </button>
                                </div>
                            )}

                            {/* Provider Action to Complete Booking */}
                            {isProvider && booking.status === 'confirmed' && (
                                <div className="pb-3 border-b border-gray-100 mb-3">
                                    <button
                                        onClick={() => handleUpdateStatus('completed')}
                                        disabled={updating}
                                        className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex justify-center items-center gap-2"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        {updating ? 'Updating...' : 'Mark as Complete'}
                                    </button>
                                </div>
                            )}

                            {/* Customer Payment Action */}
                            {isCustomer && booking.status === 'pending' && booking.payment_status !== 'paid' && (
                                <div className="pb-3 border-b border-gray-100 mb-3">
                                    <PaymentButton
                                        bookingId={bookingId}
                                        amount={booking.provider?.providerProfile?.hourly_rate || 0} // Ideally retrieve from booking snapshot
                                        currency={booking.provider?.providerProfile?.currency || 'UGX'}
                                        customer={{
                                            email: user?.email || '',
                                            name: user?.name || '',
                                            phone: user?.phone,
                                        }}
                                        onSuccess={(updatedBooking) => setBooking(updatedBooking)}
                                    />
                                </div>
                            )}

                            <button
                                onClick={() => setIsVideoOpen(true)}
                                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:from-teal-700 hover:to-emerald-700 transition-all shadow-lg shadow-teal-600/15"
                            >
                                <Video className="w-4 h-4" />
                                {isOnlineMode ? 'Start Meeting' : 'Video Call'}
                            </button>

                            <button
                                onClick={() => setShowReview(true)}
                                className="w-full flex items-center justify-center gap-2 bg-amber-50 text-amber-700 border border-amber-200 py-2.5 rounded-xl text-sm font-semibold hover:bg-amber-100 transition-colors"
                            >
                                <Star className="w-4 h-4" />
                                Leave Review
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {showReview && (
                <ReviewModal
                    bookingId={bookingId}
                    providerName={otherPerson?.name || 'Provider'}
                    onClose={() => setShowReview(false)}
                />
            )}
        </div>
    );
};
