import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../hooks/useAuth';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import api from '../lib/axios';
import {
    Clock, CheckCircle, Calendar, Star, ChevronRight,
    ClipboardList, User, ArrowRight, Loader2, TrendingUp, Search
} from 'lucide-react';

interface DashboardStats {
    pending_count: number;
    confirmed_count: number;
    completed_count: number;
    total_bookings: number;
    average_rating: number;
    total_reviews: number;
    today_bookings: any[];
    recent_reviews: any[];
}

export const ProviderDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();

    const { data: stats, isLoading } = useQuery<DashboardStats>({
        queryKey: ['provider-dashboard'],
        queryFn: async () => {
            const { data } = await api.get('/providers/me/dashboard');
            return data;
        },
    });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
            </div>
        );
    }

    return (
        <div className="page-bg">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome */}
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        Welcome back, {user?.name?.split(' ')[0]} 👋
                    </h1>
                    <p className="text-gray-500 mt-1">Here's an overview of your activity</p>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                                <Clock className="w-5 h-5 text-yellow-600" />
                            </div>
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending</span>
                        </div>
                        <p className="text-3xl font-black text-gray-900">{stats?.pending_count ?? 0}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
                                <CheckCircle className="w-5 h-5 text-teal-600" />
                            </div>
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Confirmed</span>
                        </div>
                        <p className="text-3xl font-black text-gray-900">{stats?.confirmed_count ?? 0}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-emerald-600" />
                            </div>
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Completed</span>
                        </div>
                        <p className="text-3xl font-black text-gray-900">{stats?.completed_count ?? 0}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                                <Star className="w-5 h-5 text-amber-600" />
                            </div>
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Rating</span>
                        </div>
                        <p className="text-3xl font-black text-gray-900">
                            {stats?.average_rating ?? '—'}
                            <span className="text-sm text-gray-400 font-normal ml-1">({stats?.total_reviews ?? 0})</span>
                        </p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Today's Schedule */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4.5 h-4.5 text-teal-500" />
                                <h2 className="font-bold text-gray-900">Today's Schedule</h2>
                            </div>
                            <button
                                onClick={() => navigate('/bookings')}
                                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                            >
                                View all <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {stats?.today_bookings?.length === 0 && (
                                <div className="py-10 text-center">
                                    <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                    <p className="text-sm text-gray-400">No bookings scheduled for today</p>
                                </div>
                            )}
                            {stats?.today_bookings?.map((booking) => (
                                <button
                                    key={booking.id}
                                    onClick={() => navigate(`/bookings/${booking.id}`)}
                                    className="w-full text-left flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                                        <User className="w-5 h-5 text-gray-500" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {booking.customer?.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {booking.category?.name} · {new Date(booking.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg ${booking.status === 'confirmed'
                                        ? 'bg-teal-50 text-teal-700'
                                        : 'bg-yellow-50 text-yellow-700'
                                        }`}>
                                        {booking.status}
                                    </span>
                                    <ChevronRight className="w-4 h-4 text-gray-300" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Recent Reviews */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <Star className="w-4.5 h-4.5 text-amber-500" />
                                <h2 className="font-bold text-gray-900">Recent Reviews</h2>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {stats?.recent_reviews?.length === 0 && (
                                <div className="py-10 text-center">
                                    <Star className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                    <p className="text-sm text-gray-400">No reviews yet</p>
                                </div>
                            )}
                            {stats?.recent_reviews?.map((review) => (
                                <div key={review.id} className="px-6 py-4">
                                    <div className="flex items-center gap-3 mb-2">
                                        <img
                                            src={review.reviewer?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.reviewer?.name || 'U')}&background=random&bold=true&format=svg&size=32`}
                                            alt={review.reviewer?.name}
                                            className="w-8 h-8 rounded-lg object-cover"
                                        />
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">{review.reviewer?.name}</p>
                                            <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map(s => (
                                                    <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    {review.comment && (
                                        <p className="text-xs text-gray-500 line-clamp-2">{review.comment}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-8 grid sm:grid-cols-3 gap-4">
                    <button
                        onClick={() => navigate('/bookings')}
                        className="flex items-center gap-4 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-teal-200 transition-all group"
                    >
                        <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center group-hover:bg-teal-600 transition-colors">
                            <ClipboardList className="w-5 h-5 text-teal-600 group-hover:text-white transition-colors" />
                        </div>
                        <div className="text-left">
                            <p className="font-semibold text-gray-900">Manage Bookings</p>
                            <p className="text-xs text-gray-500">View and manage all your bookings</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-300 ml-auto group-hover:text-teal-600 transition-colors" />
                    </button>
                    <button
                        onClick={() => navigate('/search')}
                        className="flex items-center gap-4 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group"
                    >
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                            <Search className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
                        </div>
                        <div className="text-left">
                            <p className="font-semibold text-gray-900">Find a Provider</p>
                            <p className="text-xs text-gray-500">Browse and book services you need</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-300 ml-auto group-hover:text-blue-600 transition-colors" />
                    </button>
                    <button
                        onClick={() => navigate('/profile')}
                        className="flex items-center gap-4 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group"
                    >
                        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 transition-colors">
                            <User className="w-5 h-5 text-emerald-600 group-hover:text-white transition-colors" />
                        </div>
                        <div className="text-left">
                            <p className="font-semibold text-gray-900">Edit Profile</p>
                            <p className="text-xs text-gray-500">Update your services, rates & availability</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-300 ml-auto group-hover:text-emerald-600 transition-colors" />
                    </button>
                </div>
            </div>
            <Footer />
        </div >
    );
};
