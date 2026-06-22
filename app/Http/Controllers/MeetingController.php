<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Services\Agora\RtcTokenBuilder2;
use Illuminate\Http\Request;

class MeetingController extends Controller
{
    public function getToken(Request $request, Booking $booking)
    {
        $user = $request->user();

        // Authorization: must be customer or provider of the booking
        if (!$user || ($booking->customer_id !== $user->id && $booking->provider_id !== $user->id)) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $appId = trim(config('services.agora.app_id'));
        $appCertificate = trim(config('services.agora.app_certificate'));
        
        if (empty($appId) || empty($appCertificate)) {
            return response()->json(['message' => 'Video calling is not configured. Please set AGORA_APP_ID and AGORA_APP_CERTIFICATE.'], 500);
        }

        $channelName = 'booking_' . $booking->id;
        $uid = (string) $user->id;
        $role = RtcTokenBuilder2::ROLE_PUBLISHER;
        $expireTimeInSeconds = 3600; // 1 hour

        $token = RtcTokenBuilder2::buildTokenWithUid(
            $appId,
            $appCertificate,
            $channelName,
            $uid,
            $role,
            $expireTimeInSeconds,
            $expireTimeInSeconds
        );

        return response()->json([
            'token' => $token,
            'channel_name' => $channelName,
            'app_id' => $appId,
            'uid' => (int) $uid
        ]);
    }
}
