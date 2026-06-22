import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBookings } from '../hooks/useBookings';
import { useAuthStore } from '../hooks/useAuth';
import {
    Calendar, Clock,
    Loader2, CheckCircle, XCircle, AlertCircle, ChevronRight
} from 'lucide-react';
import clsx from 'clsx';
import { Navbar } from '../components/Navbar';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
    pending: { label: 'Pending', color: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: Clock },
    confirmed: { label: 'Confirmed', color: 'bg-teal-50 text-teal-700 border-teal-200', icon: CheckCircle },
    in_progress: { label: 'In Progress', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: AlertCircle },
    completed: { label: 'Completed', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle },
    cancelled: { label: 'Cancelled', color: 'bg-gray-50 text-gray-500 border-gray-200', icon: XCircle },
    rejected: { label: 'Rejected', color: 'bg-red-50 text-red-700 border-red-200', icon: XCircle },
};

const MODE_LABELS: Record<string, string> = {
    online_meeting: '📹 Online Meeting',
    physical_meeting: '📍 Physical Meeting',
    home_visit: '🏠 Home Visit',
    online_consultation: '💻 Online Consultation',
};

const FILTER_TABS = [
    { value: '', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
];

export const MyBookingsPage = () => {
    const navigate = useNavigate();
    const [statusFilter, setStatusFilter] = useState('');
    const { data: bookings, isLoading } = useBookings(statusFilter || undefined);
    const { isAuthenticated } = useAuthStore();

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Sign in required</h2>
                    <p className="text-gray-500 text-sm mb-4">You need to be logged in to view your bookings.</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm"
                    >
                        Sign In
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="page-bg">
            <Navbar backTo="/" title="My Bookings" maxWidth="md" />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">My Bookings</h1>
                <p className="text-gray-500 text-sm mb-6">Track and manage all your service bookings</p>

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {FILTER_TABS.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => setStatusFilter(tab.value)}
                            className={clsx(
                                'px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all',
                                statusFilter === tab.value
                                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                                    : 'bg-white text-gray-500 border border-gray-100 hover:border-gray-200'
                            )}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Bookings List */}
                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                    </div>
                ) : !bookings || bookings.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                        <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                        <h3 className="font-bold text-gray-700 mb-1">No bookings found</h3>
                        <p className="text-gray-400 text-sm mb-6">
                            {statusFilter ? `No ${statusFilter} bookings` : 'You haven\'t made any bookings yet'}
                        </p>
                        <button
                            onClick={() => navigate('/search')}
                            className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm"
                        >
                            Find a Provider
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {bookings.map((booking) => {
                            const statusCfg = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
                            const StatusIcon = statusCfg.icon;
                            return (
                                <button
                                    key={booking.id}
                                    onClick={() => navigate(`/bookings/${booking.id}`)}
                                    className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-teal-200 transition-all p-5 text-left group"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <img
                                                src={booking.provider?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.provider?.name || 'P')}&background=random&bold=true&format=svg`}
                                                alt={booking.provider?.name}
                                                className="w-12 h-12 rounded-xl object-cover"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-bold text-gray-900 truncate group-hover:text-teal-700 transition-colors">
                                                        {booking.provider?.name || 'Provider'}
                                                    </h3>
                                                    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusCfg.color}`}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {statusCfg.label}
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                                                    {booking.category && (
                                                        <span className="font-medium text-gray-600">{booking.category.name}</span>
                                                    )}
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {new Date(booking.scheduled_at).toLocaleDateString()}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {new Date(booking.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                {booking.booking_mode && (
                                                    <span className="inline-block text-[11px] font-medium bg-gray-50 text-gray-500 px-2 py-0.5 rounded mt-2">
                                                        {MODE_LABELS[booking.booking_mode] || booking.booking_mode}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-teal-500 transition-colors flex-shrink-0 mt-1" />
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
