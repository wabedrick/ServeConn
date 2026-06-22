import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { useAuthStore } from '../hooks/useAuth';

// Define global Pusher (required by laravel-echo)
window.Pusher = Pusher;

const echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST,
    wsPort: import.meta.env.VITE_REVERB_PORT,
    wssPort: import.meta.env.VITE_REVERB_PORT,
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    enabledTransports: ['ws', 'wss'],
    authEndpoint: 'http://localhost:8000/api/broadcasting/auth',
    auth: {
        headers: {},
    },
});

// Dynamically inject the Sanctum token into Echo auth headers
export function syncEchoAuth() {
    const token = useAuthStore.getState().token;
    if (echo.connector?.options?.auth) {
        echo.connector.options.auth.headers = {
            Authorization: token ? `Bearer ${token}` : '',
            Accept: 'application/json',
        };
    }
}

export default echo;
