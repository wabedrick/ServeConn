import { MapPin } from 'lucide-react';
import { useLocationStore } from '../store/useLocationStore';

export const LocationRequest = () => {
    const { permission, setLocation, setPermission } = useLocationStore();

    const handleRequest = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation(position.coords.latitude, position.coords.longitude);
            },
            () => {
                setPermission('denied');
                alert('Location access denied. Please enable it in your browser settings to find nearby providers.');
            }
        );
    };

    if (permission === 'granted') return null;

    return (
        <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-4 rounded-xl shadow-lg shadow-teal-600/15 mb-8 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                    <MapPin className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-semibold text-lg">See providers near you</h3>
                    <p className="text-teal-100 text-sm">Allow location access to find the best services in your area.</p>
                </div>
            </div>
            <button
                onClick={handleRequest}
                className="bg-white text-teal-700 px-6 py-2.5 rounded-lg font-semibold hover:bg-teal-50 transition-colors shadow-sm"
            >
                Allow Location Access
            </button>
        </div>
    );
};
