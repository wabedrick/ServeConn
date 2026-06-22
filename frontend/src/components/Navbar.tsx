import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../hooks/useAuth';
import { NotificationBell } from './NotificationBell';
import {
    Wrench, ArrowLeft, Search, ClipboardList, Home
} from 'lucide-react';

interface NavbarProps {
    /** Show back button instead of nav links */
    backTo?: string | 'history';
    /** Page title shown beside the back button */
    title?: string;
    /** Extra element shown on the right (e.g. filter toggle) */
    rightSlot?: React.ReactNode;
    /** Max-width variant: 'lg' (default), 'md', 'full' */
    maxWidth?: 'md' | 'lg' | 'full';
}

export const Navbar = ({ backTo, title, rightSlot, maxWidth = 'lg' }: NavbarProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, isAuthenticated } = useAuthStore();

    const widthClass = {
        md: 'max-w-4xl',
        lg: 'max-w-7xl',
        full: 'max-w-full',
    }[maxWidth];

    const navLinks = [
        { path: '/', label: 'Home', icon: Home },
        { path: '/search', label: 'Find Providers', icon: Search },
        { path: '/bookings', label: 'My Bookings', icon: ClipboardList },
    ];

    const isActive = (path: string) =>
        path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

    return (
        <nav className="navbar">
            <div className={`${widthClass} mx-auto px-4 sm:px-6 lg:px-8 h-[3.75rem] flex items-center justify-between`}>
                {/* Left */}
                <div className="flex items-center gap-3">
                    {backTo && (
                        <button
                            onClick={() => backTo === 'history' ? navigate(-1) : navigate(backTo)}
                            className="p-1.5 -ml-1 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white"
                            aria-label="Go back"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                    )}
                    <button onClick={() => navigate('/')} className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                            <Wrench className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-lg font-extrabold tracking-tight text-white">
                            Serv<span className="text-emerald-300">Con</span>
                        </span>
                    </button>
                    {title && (
                        <>
                            <span className="text-white/30 hidden sm:block">|</span>
                            <span className="text-sm font-semibold text-white/80 hidden sm:block">{title}</span>
                        </>
                    )}
                </div>

                {/* Center nav links — hidden on sub-pages with back button */}
                {!backTo && (
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => {
                            const active = isActive(link.path);
                            return (
                                <button
                                    key={link.path}
                                    onClick={() => navigate(link.path)}
                                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${active
                                        ? 'bg-white/15 text-white'
                                        : 'text-white/60 hover:text-white hover:bg-white/8'
                                        }`}
                                >
                                    <link.icon className="w-3.5 h-3.5" />
                                    {link.label}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Right */}
                <div className="flex items-center gap-1.5">
                    {rightSlot}
                    {isAuthenticated && <NotificationBell />}
                    {isAuthenticated ? (
                        <button
                            onClick={() => navigate('/profile')}
                            className="flex items-center gap-2 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                            <img
                                src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=0d9488&color=fff&bold=true&format=svg&size=32`}
                                alt={user?.name}
                                className="w-7 h-7 rounded-lg object-cover ring-2 ring-white/20"
                            />
                            <span className="text-sm font-semibold text-white/90 hidden sm:block">{user?.name?.split(' ')[0]}</span>
                        </button>
                    ) : (
                        <button
                            onClick={() => navigate('/login')}
                            className="bg-white/15 hover:bg-white/25 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                        >
                            Sign In
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
};
