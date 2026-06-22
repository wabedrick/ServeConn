import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications, type AppNotification } from '../hooks/useNotifications';
import { useAuthStore } from '../hooks/useAuth';
import {
    Bell, Check, CheckCheck, Calendar, Star, MessageCircle,
    XCircle, Loader2, ChevronRight
} from 'lucide-react';

const typeIcons: Record<string, typeof Bell> = {
    booking_created: Calendar,
    booking_confirmed: Check,
    booking_rejected: XCircle,
    booking_cancelled: XCircle,
    booking_completed: CheckCheck,
    new_review: Star,
    new_message: MessageCircle,
};

const typeColors: Record<string, string> = {
    booking_created: 'bg-blue-100 text-blue-600',
    booking_confirmed: 'bg-emerald-100 text-emerald-600',
    booking_rejected: 'bg-red-100 text-red-600',
    booking_cancelled: 'bg-gray-100 text-gray-500',
    booking_completed: 'bg-teal-100 text-teal-600',
    new_review: 'bg-amber-100 text-amber-600',
    new_message: 'bg-purple-100 text-purple-600',
};

function timeAgo(dateStr: string): string {
    const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

export const NotificationBell = () => {
    const { isAuthenticated } = useAuthStore();
    const { notifications, unreadCount, markRead, markAllRead, isLoading, isError, error, refetch } = useNotifications();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    // Close on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    if (!isAuthenticated) return null;

    const handleClick = (n: AppNotification) => {
        if (!n.read_at) markRead.mutate(n.id);
        if (n.data?.booking_id) {
            navigate(`/bookings/${n.data.booking_id}`);
            setOpen(false);
        }
    };

    const toggleOpen = () => {
        if (!open) refetch();
        setOpen(!open);
    };

    return (
        <div ref={ref} className="relative">
            <button
                onClick={toggleOpen}
                className="relative p-2 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white"
                aria-label="Notifications"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 ring-2 ring-white">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-fade-in">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                        {unreadCount > 0 && (
                            <button
                                onClick={() => markAllRead.mutate()}
                                className="text-xs text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-1"
                            >
                                <CheckCheck className="w-3.5 h-3.5" />
                                Mark all read
                            </button>
                        )}
                    </div>

                    {/* List */}
                    <div className="max-h-80 overflow-y-auto">
                        {isLoading && (
                            <div className="flex justify-center py-8">
                                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                            </div>
                        )}

                        {isError && (
                            <div className="p-4 text-center">
                                <p className="text-xs text-red-500 font-medium">Failed to load notifications</p>
                                <p className="text-[10px] text-gray-400 mt-1">{error?.message}</p>
                            </div>
                        )}

                        {!isLoading && !isError && notifications.length === 0 && (
                            <div className="py-10 text-center">
                                <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                <p className="text-sm text-gray-400">No notifications yet</p>
                            </div>
                        )}

                        {notifications.map((n) => {
                            const Icon = typeIcons[n.type] || Bell;
                            const colorClass = typeColors[n.type] || 'bg-gray-100 text-gray-500';
                            return (
                                <button
                                    key={n.id}
                                    onClick={() => handleClick(n)}
                                    className={`w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 ${!n.read_at ? 'bg-teal-50/40' : ''}`}
                                >
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className={`text-sm ${!n.read_at ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                                            {n.title}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>
                                        <p className="text-[10px] text-gray-400 mt-1">{timeAgo(n.created_at)}</p>
                                    </div>
                                    {n.data?.booking_id && (
                                        <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="px-4 py-2.5 border-t border-gray-100 text-center">
                            <button
                                onClick={() => { navigate('/bookings'); setOpen(false); }}
                                className="text-xs text-teal-600 hover:text-teal-700 font-semibold"
                            >
                                View all activity →
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
