import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, fetchMe } from '../hooks/useAuth';
import { Wrench, Mail, Phone, ArrowRight, Loader2, CheckCircle, RotateCcw, ShieldCheck } from 'lucide-react';
import api from '../lib/axios';

export const VerifyPage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuthStore();

    const [emailCode, setEmailCode] = useState('');
    const [phoneCode, setPhoneCode] = useState('');
    const [emailVerified, setEmailVerified] = useState(!!user?.email_verified_at);
    const [phoneVerified, setPhoneVerified] = useState(!!user?.phone_verified_at);
    const [emailLoading, setEmailLoading] = useState(false);
    const [phoneLoading, setPhoneLoading] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [emailResendCooldown, setEmailResendCooldown] = useState(0);
    const [phoneResendCooldown, setPhoneResendCooldown] = useState(0);

    // Redirect if not logged in
    useEffect(() => {
        if (!isAuthenticated) navigate('/login');
    }, [isAuthenticated, navigate]);

    // Redirect once fully verified
    useEffect(() => {
        if (emailVerified && phoneVerified) {
            fetchMe().then(() => navigate('/'));
        }
    }, [emailVerified, phoneVerified, navigate]);

    // Cooldown timers
    useEffect(() => {
        if (emailResendCooldown <= 0) return;
        const t = setTimeout(() => setEmailResendCooldown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [emailResendCooldown]);

    useEffect(() => {
        if (phoneResendCooldown <= 0) return;
        const t = setTimeout(() => setPhoneResendCooldown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [phoneResendCooldown]);

    const resendEmail = useCallback(async () => {
        try {
            await api.post('/auth/send-email-otp');
            setEmailResendCooldown(60);
            setEmailError('');
        } catch (err: any) {
            setEmailError(err.response?.data?.message || 'Failed to resend code.');
        }
    }, []);

    const resendPhone = useCallback(async () => {
        try {
            await api.post('/auth/send-phone-otp');
            setPhoneResendCooldown(60);
            setPhoneError('');
        } catch (err: any) {
            setPhoneError(err.response?.data?.message || 'Failed to resend code.');
        }
    }, []);

    const handleVerifyEmail = async () => {
        if (emailCode.length !== 6) return;
        setEmailLoading(true);
        setEmailError('');
        try {
            await api.post('/auth/verify-email', { code: emailCode });
            setEmailVerified(true);
        } catch (err: any) {
            setEmailError(err.response?.data?.message || 'Verification failed.');
        } finally {
            setEmailLoading(false);
        }
    };

    const handleVerifyPhone = async () => {
        if (phoneCode.length !== 6) return;
        setPhoneLoading(true);
        setPhoneError('');
        try {
            await api.post('/auth/verify-phone', { code: phoneCode });
            setPhoneVerified(true);
        } catch (err: any) {
            setPhoneError(err.response?.data?.message || 'Verification failed.');
        } finally {
            setPhoneLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/40 to-emerald-50/30 flex items-center justify-center p-4">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-200/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-emerald-200/20 rounded-full blur-3xl" />

            <div className="relative w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-600/20">
                            <Wrench className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-2xl font-extrabold tracking-tight text-gray-900">
                            Serv<span className="text-gradient">Con</span>
                        </span>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <ShieldCheck className="w-6 h-6 text-teal-600" />
                        <h1 className="text-2xl font-bold text-gray-900">Verify Your Account</h1>
                    </div>
                    <p className="text-gray-500 text-sm text-center mb-8">
                        We sent verification codes to your email and phone
                    </p>

                    {/* Email Verification */}
                    <div className={`p-4 rounded-2xl border-2 mb-4 transition-all ${emailVerified ? 'border-emerald-200 bg-emerald-50' : 'border-gray-100 bg-gray-50'}`}>
                        <div className="flex items-center gap-2 mb-3">
                            <Mail className={`w-4.5 h-4.5 ${emailVerified ? 'text-emerald-600' : 'text-gray-500'}`} />
                            <span className="font-semibold text-sm text-gray-900">Email Verification</span>
                            {emailVerified && <CheckCircle className="w-4 h-4 text-emerald-600 ml-auto" />}
                        </div>
                        <p className="text-xs text-gray-500 mb-3 truncate">Code sent to {user.email}</p>

                        {!emailVerified ? (
                            <>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={emailCode}
                                        onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="000000"
                                        maxLength={6}
                                        className="flex-1 text-center tracking-[0.4em] font-mono text-lg py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                    />
                                    <button
                                        onClick={handleVerifyEmail}
                                        disabled={emailCode.length !== 6 || emailLoading}
                                        className="px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                                    >
                                        {emailLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                                    </button>
                                </div>
                                {emailError && <p className="text-red-600 text-xs mt-2">{emailError}</p>}
                                <button
                                    onClick={resendEmail}
                                    disabled={emailResendCooldown > 0}
                                    className="text-xs text-teal-600 hover:text-teal-700 mt-2 flex items-center gap-1 disabled:text-gray-400"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    {emailResendCooldown > 0 ? `Resend in ${emailResendCooldown}s` : 'Resend code'}
                                </button>
                            </>
                        ) : (
                            <p className="text-emerald-700 text-sm font-medium">✓ Email verified</p>
                        )}
                    </div>

                    {/* Phone Verification */}
                    <div className={`p-4 rounded-2xl border-2 transition-all ${phoneVerified ? 'border-emerald-200 bg-emerald-50' : 'border-gray-100 bg-gray-50'}`}>
                        <div className="flex items-center gap-2 mb-3">
                            <Phone className={`w-4.5 h-4.5 ${phoneVerified ? 'text-emerald-600' : 'text-gray-500'}`} />
                            <span className="font-semibold text-sm text-gray-900">Phone Verification</span>
                            {phoneVerified && <CheckCircle className="w-4 h-4 text-emerald-600 ml-auto" />}
                        </div>
                        <p className="text-xs text-gray-500 mb-3 truncate">Code sent to {user.phone || 'your phone'}</p>

                        {!phoneVerified ? (
                            <>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={phoneCode}
                                        onChange={(e) => setPhoneCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="000000"
                                        maxLength={6}
                                        className="flex-1 text-center tracking-[0.4em] font-mono text-lg py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                                    />
                                    <button
                                        onClick={handleVerifyPhone}
                                        disabled={phoneCode.length !== 6 || phoneLoading}
                                        className="px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                                    >
                                        {phoneLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                                    </button>
                                </div>
                                {phoneError && <p className="text-red-600 text-xs mt-2">{phoneError}</p>}
                                <button
                                    onClick={resendPhone}
                                    disabled={phoneResendCooldown > 0}
                                    className="text-xs text-teal-600 hover:text-teal-700 mt-2 flex items-center gap-1 disabled:text-gray-400"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    {phoneResendCooldown > 0 ? `Resend in ${phoneResendCooldown}s` : 'Resend code'}
                                </button>
                            </>
                        ) : (
                            <p className="text-emerald-700 text-sm font-medium">✓ Phone verified</p>
                        )}
                    </div>

                    {emailVerified && phoneVerified && (
                        <div className="mt-6 text-center">
                            <Loader2 className="w-5 h-5 animate-spin text-teal-600 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">Redirecting…</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
