import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { ProviderDashboard } from './pages/ProviderDashboard';
import { SearchPage } from './pages/SearchPage';
import { BookingPage } from './pages/BookingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyPage } from './pages/VerifyPage';
import { ProviderDetailPage } from './pages/ProviderDetailPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { useAuthStore } from './hooks/useAuth';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 1000 * 60 * 5,
        },
    },
});

/**
 * Wrapper that redirects authenticated-but-unverified users to /verify.
 */
const RequireVerification = ({ children }: { children: React.ReactNode }) => {
    const { user, isAuthenticated } = useAuthStore();
    if (isAuthenticated && user && (!user.email_verified_at || !user.phone_verified_at)) {
        return <Navigate to="/verify" replace />;
    }
    return <>{children}</>;
};
/**
 * Routes providers to their dashboard, customers to the main landing page.
 */
const SmartHome = () => {
    const { user, isAuthenticated } = useAuthStore();
    if (isAuthenticated && user?.role === 'provider') {
        return <ProviderDashboard />;
    }
    return <Dashboard />;
};

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Router>
                <Routes>
                    {/* Public / auth routes */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/verify" element={<VerifyPage />} />

                    {/* All other routes require verification */}
                    <Route path="/" element={<RequireVerification><SmartHome /></RequireVerification>} />
                    <Route path="/search" element={<RequireVerification><SearchPage /></RequireVerification>} />
                    <Route path="/providers/:id" element={<RequireVerification><ProviderDetailPage /></RequireVerification>} />
                    <Route path="/bookings" element={<RequireVerification><MyBookingsPage /></RequireVerification>} />
                    <Route path="/bookings/:id" element={<RequireVerification><BookingPage /></RequireVerification>} />
                    <Route path="/profile" element={<RequireVerification><ProfilePage /></RequireVerification>} />
                </Routes>
            </Router>
        </QueryClientProvider>
    );
}

export default App;

