import { useState, useEffect } from 'react';
import api from '../lib/axios';

export const useVideoCall = (bookingId: number) => {
    const [token, setToken] = useState<string | null>(null);
    const [channelName, setChannelName] = useState<string | null>(null);
    const [appId, setAppId] = useState<string | null>(null);
    const [uid, setUid] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchToken = async () => {
            try {
                const response = await api.get(`/bookings/${bookingId}/meeting-token`);
                setToken(response.data.token);
                setChannelName(response.data.channel_name);
                setAppId(response.data.app_id);
                setUid(response.data.uid);
            } catch (err: any) {
                console.error("Failed to get token", err);
                const msg = err.response?.data?.message || "Failed to initialize video call";
                setError(msg);
            }
        };

        if (bookingId) {
            fetchToken();
        }
    }, [bookingId]);

    return { token, channelName, appId, uid, error };
};
