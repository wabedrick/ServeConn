import { useNavigate } from 'react-router-dom';
import { LocationRequest } from '../components/LocationRequest';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import {
    Search, MapPin, Wrench, Zap, Sparkles, Car, Hammer, Paintbrush,
    Flower2, Fan, Users, User, MessagesSquare, GraduationCap,
    Briefcase, Megaphone, Calendar, Shield, Clock, Star, ArrowRight,
    ChevronRight
} from 'lucide-react';
import { useCategories, type Category } from '../hooks/useCategories';

const CATEGORY_ICONS: Record<string, any> = {
    'Plumber': Wrench,
    'Electrician': Zap,
    'Cleaner': Sparkles,
    'Mechanic': Car,
    'Carpenter': Hammer,
    'Painter': Paintbrush,
    'Gardener': Flower2,
    'AC Technician': Fan,
    'Welder': Wrench,
    'Pest Control': Sparkles,
    'Motivational Speaker': Megaphone,
    'Counselor': Users,
    'Consultant': Briefcase,
    'Life Coach': User,
    'Event Planner': Calendar,
    'Digital Marketer': MessagesSquare,
    'Tutor': GraduationCap,
};

const HOW_IT_WORKS = [
    {
        icon: Search,
        title: 'Search',
        description: 'Browse verified professionals by category or location.',
        color: 'teal',
    },
    {
        icon: Star,
        title: 'Compare',
        description: 'Read reviews, check ratings, and compare hourly rates.',
        color: 'amber',
    },
    {
        icon: Calendar,
        title: 'Book',
        description: 'Schedule a service at a time that works for you.',
        color: 'emerald',
    },
];

export const Dashboard = () => {
    const navigate = useNavigate();
    const { data: categories } = useCategories();

    const blueCollar = (categories as Category[])?.filter(
        (c) => c.type === 'blue_collar' || c.type === 'physical'
    ) ?? [];
    const whiteCollar = (categories as Category[])?.filter(
        (c) => c.type === 'white_collar' || c.type === 'professional'
    ) ?? [];

    const getIcon = (name: string) => CATEGORY_ICONS[name] || Wrench;

    const handleCategoryClick = (id: number) => {
        navigate(`/search?category=${id}`);
    };

    return (
        <div className="page-bg">
            <Navbar />

            {/* ── Hero ── */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-teal-50/40 to-emerald-50/30 pt-16 pb-24 md:pt-24 md:pb-32">
                {/* Decorative blobs */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl -translate-y-1/2" />
                <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-emerald-200/30 rounded-full blur-3xl translate-y-1/2" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="max-w-3xl mx-auto animate-fade-in-up">
                        <div className="inline-flex items-center gap-2 bg-teal-100/80 text-teal-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
                            <Shield className="w-3.5 h-3.5" />
                            Verified &amp; Trusted Professionals
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-gray-900 leading-[1.1]">
                            The Right Pro,{' '}
                            <span className="text-gradient">Right Now</span>
                        </h1>
                        <p className="mt-5 text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
                            From quick home repairs to expert consultations — find, compare, and book trusted service providers near you in seconds.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="mt-10 max-w-xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
                        <div className="flex gap-2 bg-white p-2 rounded-2xl shadow-xl shadow-gray-200/60 border border-gray-100">
                            <div className="flex-1 flex items-center px-4">
                                <MapPin className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
                                <input
                                    type="text"
                                    placeholder="Enter your location…"
                                    className="w-full py-3 bg-transparent focus:outline-none text-gray-900 placeholder-gray-400"
                                />
                            </div>
                            <button
                                onClick={() => navigate('/search')}
                                className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold px-7 py-3 rounded-xl transition-all shadow-lg shadow-teal-600/25 hover:shadow-teal-600/40 flex items-center gap-2"
                            >
                                <Search className="w-4 h-4" />
                                <span className="hidden sm:inline">Search</span>
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="mt-14 flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-sm animate-fade-in" style={{ animationDelay: '0.3s' }}>
                        <div className="flex items-center gap-2 text-gray-500">
                            <Users className="w-4 h-4 text-teal-500" />
                            <span><strong className="text-gray-900">500+</strong> Professionals</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-500">
                            <Star className="w-4 h-4 text-amber-500" />
                            <span><strong className="text-gray-900">4.9</strong> Avg. Rating</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-500">
                            <Clock className="w-4 h-4 text-emerald-500" />
                            <span><strong className="text-gray-900">Same-day</strong> Availability</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Location Request (if needed) ── */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
                <LocationRequest />
            </div>

            {/* ── Services Section ── */}
            <section id="services" className="py-20 md:py-28">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Blue Collar */}
                    {blueCollar.length > 0 && (
                        <div className="mb-20">
                            <div className="flex items-end justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-teal-100 rounded-xl text-teal-600">
                                        <Wrench className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Home &amp; Trade Services</h2>
                                        <p className="text-gray-500 text-sm mt-0.5">Skilled tradespeople for every household need</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigate('/search')}
                                    className="hidden sm:flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors"
                                >
                                    View all <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {blueCollar.map((cat) => {
                                    const Icon = getIcon(cat.name);
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => handleCategoryClick(cat.id)}
                                            className="group relative flex flex-col items-center justify-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300"
                                        >
                                            <div className="w-14 h-14 bg-gradient-to-br from-teal-50 to-teal-100 text-teal-600 rounded-2xl flex items-center justify-center mb-3 group-hover:from-teal-600 group-hover:to-emerald-600 group-hover:text-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-teal-600/20">
                                                <Icon className="w-6 h-6" />
                                            </div>
                                            <span className="font-semibold text-sm text-gray-700 group-hover:text-gray-900 text-center leading-tight">{cat.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* White Collar */}
                    {whiteCollar.length > 0 && (
                        <div>
                            <div className="flex items-end justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-amber-100 rounded-xl text-amber-600">
                                        <Briefcase className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Professional Services</h2>
                                        <p className="text-gray-500 text-sm mt-0.5">Expert consultants, coaches &amp; advisors</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigate('/search')}
                                    className="hidden sm:flex items-center gap-1 text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors"
                                >
                                    View all <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {whiteCollar.map((cat) => {
                                    const Icon = getIcon(cat.name);
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => handleCategoryClick(cat.id)}
                                            className="group relative flex flex-col items-center justify-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-amber-200 hover:-translate-y-1 transition-all duration-300"
                                        >
                                            <div className="w-14 h-14 bg-gradient-to-br from-amber-50 to-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-3 group-hover:from-amber-500 group-hover:to-orange-500 group-hover:text-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-amber-500/20">
                                                <Icon className="w-6 h-6" />
                                            </div>
                                            <span className="font-semibold text-sm text-gray-700 group-hover:text-gray-900 text-center leading-tight">{cat.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* ── How It Works ── */}
            <section id="how-it-works" className="py-20 md:py-28 bg-gradient-to-b from-gray-50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
                    <p className="text-gray-500 max-w-xl mx-auto mb-16">Getting help is simple. Three easy steps to connect with the right professional.</p>

                    <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
                        {HOW_IT_WORKS.map((step, idx) => {
                            const StepIcon = step.icon;
                            const bgColor = step.color === 'teal' ? 'from-teal-500 to-teal-600' : step.color === 'amber' ? 'from-amber-500 to-orange-500' : 'from-emerald-500 to-teal-500';
                            const shadowColor = step.color === 'teal' ? 'shadow-teal-500/20' : step.color === 'amber' ? 'shadow-amber-500/20' : 'shadow-emerald-500/20';
                            return (
                                <div key={idx} className="relative flex flex-col items-center">
                                    <div className="text-sm font-black text-gray-200 mb-4">0{idx + 1}</div>
                                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${bgColor} flex items-center justify-center shadow-xl ${shadowColor} mb-6`}>
                                        <StepIcon className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="font-bold text-lg text-gray-900 mb-2">{step.title}</h3>
                                    <p className="text-gray-500 text-sm leading-relaxed max-w-xs">{step.description}</p>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => navigate('/search')}
                        className="mt-14 inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-xl shadow-teal-600/20 hover:shadow-teal-600/40 hover:from-teal-700 hover:to-emerald-700 transition-all"
                    >
                        Find a Professional <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </section>

            <Footer />
        </div>
    );
};
