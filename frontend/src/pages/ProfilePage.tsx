import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, logout, fetchMe } from '../hooks/useAuth';
import { useCategories, type Category } from '../hooks/useCategories';
import api from '../lib/axios';
import {
    User, Mail, Phone, Shield, Briefcase, Wrench,
    DollarSign, FileText, Save, Loader2, Power, Camera, Check, MapPin, Navigation
} from 'lucide-react';
import { Navbar } from '../components/Navbar';

export const ProfilePage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, updateUser } = useAuthStore();
    const { data: categories } = useCategories();

    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [bio, setBio] = useState(user?.provider_profile?.bio || '');
    const [hourlyRate, setHourlyRate] = useState(String(user?.provider_profile?.hourly_rate || ''));
    const [currency, setCurrency] = useState<'USD' | 'UGX'>(user?.provider_profile?.currency || 'UGX');
    const [selectedServices, setSelectedServices] = useState<number[]>([]);
    const [lat, setLat] = useState<number | null>(user?.provider_location?.coordinates?.lat || null);
    const [lng, setLng] = useState<number | null>(user?.provider_location?.coordinates?.lng || null);
    const [address, setAddress] = useState(user?.provider_location?.address || '');
    const [locating, setLocating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    // Initialize selected services from user data
    useEffect(() => {
        if (user?.services) {
            setSelectedServices(user.services.map((s) => s.id));
        }
    }, [user?.services]);

    // Fetch full user data on mount (to get services)
    useEffect(() => {
        if (isAuthenticated) {
            fetchMe().catch(() => { });
        }
    }, [isAuthenticated]);

    if (!isAuthenticated || !user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Sign in required</h2>
                    <p className="text-gray-500 text-sm mb-4">You need to be logged in to view your profile.</p>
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

    const isProvider = user.role === 'provider';

    const toggleService = (catId: number) => {
        setSelectedServices((prev) =>
            prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
        );
    };

    const detectLocation = () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const newLat = position.coords.latitude;
                const newLng = position.coords.longitude;
                setLat(newLat);
                setLng(newLng);
                // Reverse geocode for address
                try {
                    const resp = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${newLat}&lon=${newLng}&format=json&addressdetails=1`
                    );
                    const geo = await resp.json();

                    if (geo.error) {
                        setAddress(`Lat: ${newLat.toFixed(4)}, Lng: ${newLng.toFixed(4)}`);
                    } else if (geo.address) {
                        const a = geo.address;
                        // Prioritize: suburb > village > town > city
                        const area = a.suburb || a.neighbourhood || a.residential || a.village || a.hamlet || a.road;
                        const city1 = a.city || a.town || a.municipality;
                        const city2 = a.county || a.state_district || a.region || a.state;

                        const parts = [];
                        if (area) parts.push(area);
                        if (city1 && city1 !== area) parts.push(city1);
                        if (city2 && city2 !== city1 && city2 !== area && parts.length < 2) parts.push(city2);

                        if (parts.length > 0) {
                            setAddress(parts.join(', '));
                        } else {
                            // Absolute fallback
                            setAddress(geo.display_name?.split(',')[0] || geo.display_name || '');
                        }
                    } else if (geo.display_name) {
                        setAddress(geo.display_name);
                    }
                } catch (e) {
                    console.error("Geocoding failed", e);
                    // Fallback to coordinates on error
                    setAddress(`${newLat.toFixed(4)}, ${newLng.toFixed(4)}`);
                }
                setLocating(false);
            },
            () => {
                setError('Location access denied. Please enable location permissions.');
                setLocating(false);
            },
            { enableHighAccuracy: true }
        );
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess(false);

        try {
            const payload: Record<string, any> = { name, phone };
            if (isProvider) {
                payload.bio = bio;
                payload.hourly_rate = Number(hourlyRate) || 0;
                payload.currency = currency;
                payload.service_ids = selectedServices;
                if (lat && lng) {
                    payload.lat = lat;
                    payload.lng = lng;
                    payload.address = address;
                }
            }

            const { data } = await api.put('/auth/profile', payload);
            updateUser(data);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update profile.');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const allCategories = (categories as Category[]) || [];
    const blueCollar = allCategories.filter((c) => c.type === 'blue_collar' || c.type === 'physical');
    const whiteCollar = allCategories.filter((c) => c.type === 'white_collar' || c.type === 'professional');

    return (
        <div className="page-bg">
            <Navbar
                backTo="/"
                title="Profile"
                maxWidth="md"
                rightSlot={
                    <button
                        onClick={() => setShowLogoutConfirm(true)}
                        className="flex items-center gap-2 bg-white/10 hover:bg-red-500/20 text-white/80 hover:text-red-200 px-3 py-1.5 rounded-lg transition-all text-sm font-medium"
                    >
                        <Power className="w-4 h-4" />
                        <span className="hidden sm:inline">Sign Out</span>
                    </button>
                }
            />

            {/* Logout Confirmation Modal */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowLogoutConfirm(false)} />
                    <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in fade-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4 mx-auto">
                            <Power className="w-6 h-6 text-red-600" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Sign Out?</h3>
                        <p className="text-gray-500 text-center text-sm mb-6">
                            Are you sure you want to sign out of your account? You'll need to sign in again to access your profile.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
                {/* Avatar + Info Header */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                    <div className={`h-24 ${isProvider
                        ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                        : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                        }`} />
                    <div className="px-6 pb-6 -mt-10">
                        <div className="flex items-end gap-4">
                            <div className="relative">
                                <img
                                    src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&bold=true&size=96&format=svg`}
                                    alt={user.name}
                                    className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-lg"
                                />
                                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-white shadow flex items-center justify-center">
                                    <Camera className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </div>
                            <div className="pb-1">
                                <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${isProvider
                                        ? 'bg-amber-50 text-amber-700'
                                        : 'bg-teal-50 text-teal-700'
                                        }`}>
                                        {isProvider ? 'Service Provider' : 'Customer'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Form */}
                <form onSubmit={handleSave}>
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-5">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            Personal Information
                        </h3>

                        {error && (
                            <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                                <Shield className="w-4 h-4" /> Profile updated successfully!
                            </div>
                        )}

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="email"
                                    value={user.email}
                                    disabled
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-sm text-gray-400 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Phone</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+256 700 000 000"
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Provider-specific fields */}
                    {isProvider && (
                        <>
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-5 mt-6">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                    <Briefcase className="w-4 h-4 text-amber-500" />
                                    Provider Details
                                </h3>

                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Bio</label>
                                    <div className="relative">
                                        <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                        <textarea
                                            value={bio}
                                            onChange={(e) => setBio(e.target.value)}
                                            placeholder="Tell customers about your experience and services..."
                                            rows={4}
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Hourly Rate</label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            <input
                                                type="number"
                                                value={hourlyRate}
                                                onChange={(e) => setHourlyRate(e.target.value)}
                                                placeholder={currency === 'UGX' ? '50000' : '25.00'}
                                                min="0"
                                                step={currency === 'UGX' ? '1000' : '0.01'}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div className="flex rounded-xl border border-gray-200 overflow-hidden">
                                            <button
                                                type="button"
                                                onClick={() => setCurrency('UGX')}
                                                className={`px-4 py-3 text-sm font-bold transition-all ${currency === 'UGX'
                                                    ? 'bg-teal-600 text-white'
                                                    : 'bg-white text-gray-400 hover:bg-gray-50'
                                                    }`}
                                            >
                                                UGX
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setCurrency('USD')}
                                                className={`px-4 py-3 text-sm font-bold transition-all ${currency === 'USD'
                                                    ? 'bg-teal-600 text-white'
                                                    : 'bg-white text-gray-400 hover:bg-gray-50'
                                                    }`}
                                            >
                                                USD
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Location */}
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mt-6">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-1">
                                    <MapPin className="w-4 h-4 text-red-500" />
                                    Your Location
                                </h3>
                                <p className="text-xs text-gray-500 mb-4">Customers search for providers near them. Set your location so you appear in results.</p>

                                <button
                                    type="button"
                                    onClick={detectLocation}
                                    disabled={locating}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-50 to-emerald-50 border-2 border-dashed border-teal-300 text-teal-700 py-3.5 rounded-xl text-sm font-semibold hover:from-teal-100 hover:to-emerald-100 transition-all disabled:opacity-60 mb-4"
                                >
                                    {locating ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" /> Detecting location…</>
                                    ) : (
                                        <><Navigation className="w-4 h-4" /> Use My Current Location</>
                                    )}
                                </button>

                                {lat && lng && (
                                    <div className="bg-emerald-50 border border-emerald-100 px-4 py-3 rounded-xl text-sm text-emerald-700 mb-4 flex items-center gap-2">
                                        <MapPin className="w-4 h-4 flex-shrink-0" />
                                        <span>📍 {lat.toFixed(4)}, {lng.toFixed(4)}</span>
                                    </div>
                                )}

                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Address / Area</label>
                                    <input
                                        type="text"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="e.g. Kampala, Nakasero Hill"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            {/* Service Categories Selection */}
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mt-6">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-1">
                                    <Wrench className="w-4 h-4 text-teal-500" />
                                    Services You Offer
                                </h3>
                                <p className="text-xs text-gray-500 mb-5">Select the categories that match your skills. This is how customers will find you.</p>

                                {blueCollar.length > 0 && (
                                    <div className="mb-5">
                                        <h4 className="text-xs font-bold text-teal-600 uppercase tracking-wider mb-3">Trades & Hands-on Services</h4>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                            {blueCollar.map((cat) => {
                                                const isSelected = selectedServices.includes(cat.id);
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => toggleService(cat.id)}
                                                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${isSelected
                                                            ? 'border-teal-500 bg-teal-50 text-teal-700'
                                                            : 'border-gray-100 text-gray-500 hover:border-gray-200 hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        {isSelected && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
                                                        <span className="truncate">{cat.name}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {whiteCollar.length > 0 && (
                                    <div>
                                        <h4 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-3">Professional Services</h4>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                            {whiteCollar.map((cat) => {
                                                const isSelected = selectedServices.includes(cat.id);
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => toggleService(cat.id)}
                                                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${isSelected
                                                            ? 'border-amber-400 bg-amber-50 text-amber-700'
                                                            : 'border-gray-100 text-gray-500 hover:border-gray-200 hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        {isSelected && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
                                                        <span className="truncate">{cat.name}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {selectedServices.length > 0 && (
                                    <p className="text-xs text-teal-600 font-semibold mt-4">
                                        {selectedServices.length} service{selectedServices.length !== 1 ? 's' : ''} selected
                                    </p>
                                )}
                            </div>
                        </>
                    )}

                    {/* Save Button */}
                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full mt-6 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-600/20 hover:shadow-teal-600/40 hover:from-teal-700 hover:to-emerald-700 disabled:opacity-60"
                    >
                        {saving ? (
                            <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                        ) : (
                            <><Save className="w-4 h-4" /> Save Changes</>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};
