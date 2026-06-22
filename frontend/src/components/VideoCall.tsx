import { useState, useMemo, useEffect } from "react";
import {
    AgoraRTCProvider,
    LocalVideoTrack,
    RemoteUser,
    useJoin,
    useLocalCameraTrack,
    useLocalMicrophoneTrack,
    usePublish,
    useRemoteUsers,
} from "agora-rtc-react";
import AgoraRTC from "agora-rtc-sdk-ng";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import { useVideoCall } from '../hooks/useVideoCall';

export const VideoCall = ({ bookingId, onClose }: { bookingId: number, onClose: () => void }) => {
    const { appId, channelName, token, uid, error } = useVideoCall(bookingId);

    // Agora Client created once
    const client = useMemo(() => AgoraRTC.createClient({ mode: "rtc", codec: "vp8" }), []) as any;

    if (error) return (
        <div className="fixed inset-0 bg-gray-900/80 z-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-8 max-w-md text-center">
                <div className="text-red-500 text-lg font-bold mb-2">Video Call Error</div>
                <p className="text-gray-600 mb-4">{error}</p>
                <button onClick={onClose} className="bg-gray-100 px-4 py-2 rounded-lg hover:bg-gray-200">Close</button>
            </div>
        </div>
    );

    if (!appId || !token || !channelName || !uid) return (
        <div className="fixed inset-0 bg-gray-900 z-50 flex items-center justify-center">
            <div className="text-center text-white">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" />
                <p>Connecting to video call…</p>
            </div>
        </div>
    );

    return (
        <AgoraRTCProvider client={client}>
            <VideoRoom
                appId={appId}
                channelName={channelName}
                token={token}
                uid={uid}
                onClose={onClose}
            />
        </AgoraRTCProvider>
    );
};

const VideoRoom = ({ appId, channelName, token, uid, onClose }: any) => {
    const [cameraOn, setCameraOn] = useState(false);
    const { localMicrophoneTrack } = useLocalMicrophoneTrack();
    const { localCameraTrack } = useLocalCameraTrack(cameraOn);
    const remoteUsers = useRemoteUsers();

    useJoin({ appid: appId, channel: channelName, token: token, uid: uid });
    usePublish([localMicrophoneTrack, localCameraTrack]);

    useEffect(() => {
        return () => {
            if (localCameraTrack) {
                localCameraTrack.stop();
                localCameraTrack.close();
            }
            if (localMicrophoneTrack) {
                localMicrophoneTrack.stop();
                localMicrophoneTrack.close();
            }
        };
    }, [localCameraTrack, localMicrophoneTrack]);

    const [micOn, setMicOn] = useState(true);

    return (
        <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col">
            {/* Header */}
            <div className="bg-gray-800 p-4 flex justify-between items-center text-white">
                <h2 className="font-semibold">Live Consultation</h2>
                <div className="text-sm opacity-75">Room: {channelName}</div>
            </div>

            {/* Main Video Area */}
            <div className="flex-1 relative p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Local User */}
                <div className="relative bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700">
                    {cameraOn && localCameraTrack ? (
                        <LocalVideoTrack track={localCameraTrack} play={true} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <VideoOff className="w-12 h-12" />
                        </div>
                    )}
                    <div className="absolute bottom-4 left-4 text-white bg-black/50 px-2 py-1 rounded text-sm">You</div>
                </div>

                {/* Remote Users */}
                {remoteUsers.map((user) => (
                    <div key={user.uid} className="relative bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700">
                        <RemoteUser user={user} className="w-full h-full object-cover" />
                        <div className="absolute bottom-4 left-4 text-white bg-black/50 px-2 py-1 rounded text-sm">Participant</div>
                    </div>
                ))}

                {remoteUsers.length === 0 && (
                    <div className="flex items-center justify-center bg-gray-800 rounded-xl border border-gray-700 text-gray-400">
                        Waiting for others to join...
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="bg-gray-800 p-6 flex justify-center gap-4">
                <button
                    onClick={() => { setMicOn(a => !a); localMicrophoneTrack?.setMuted(micOn); }}
                    className={`p-4 rounded-full ${micOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500 text-white hover:bg-red-600'}`}
                >
                    {micOn ? <Mic /> : <MicOff />}
                </button>

                <button
                    onClick={() => setCameraOn(a => !a)}
                    className={`p-4 rounded-full ${cameraOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500 text-white hover:bg-red-600'}`}
                >
                    {cameraOn ? <Video /> : <VideoOff />}
                </button>

                <button
                    onClick={onClose}
                    className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700"
                >
                    <PhoneOff />
                </button>
            </div>
        </div>
    );
};
