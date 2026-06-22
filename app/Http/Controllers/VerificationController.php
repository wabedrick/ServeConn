<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class VerificationController extends Controller
{
    /**
     * Send email OTP.
     */
    public function sendEmailOtp(Request $request)
    {
        $user = $request->user();

        if ($user->email_verified_at) {
            return response()->json(['message' => 'Email already verified.'], 422);
        }

        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $cacheKey = "email_otp_{$user->id}";

        // Rate limit: 1 OTP per 60 seconds
        if (Cache::has("{$cacheKey}_cooldown")) {
            return response()->json(['message' => 'Please wait before requesting a new code.'], 429);
        }

        Cache::put($cacheKey, $code, now()->addMinutes(10));
        Cache::put("{$cacheKey}_cooldown", true, now()->addSeconds(60));

        // Send email
        try {
            Mail::raw("Your ServCon verification code is: {$code}", function ($message) use ($user) {
                $message->to($user->email)
                    ->subject('ServCon - Email Verification Code');
            });
        } catch (\Exception $e) {
            Log::warning("Failed to send email OTP to {$user->email}: {$e->getMessage()}");
            // Still return success — code is cached, user can try to verify
        }

        Log::info("Email OTP for user {$user->id} ({$user->email}): {$code}");

        return response()->json(['message' => 'Verification code sent to your email.']);
    }

    /**
     * Verify email OTP.
     */
    public function verifyEmail(Request $request)
    {
        $request->validate(['code' => 'required|string|size:6']);

        $user = $request->user();

        if ($user->email_verified_at) {
            return response()->json(['message' => 'Email already verified.'], 422);
        }

        $cacheKey = "email_otp_{$user->id}";
        $storedCode = Cache::get($cacheKey);

        if (!$storedCode || $storedCode !== $request->code) {
            return response()->json(['message' => 'Invalid or expired verification code.'], 422);
        }

        $user->email_verified_at = now();
        $user->save();

        Cache::forget($cacheKey);

        return response()->json([
            'message' => 'Email verified successfully.',
            'email_verified_at' => $user->email_verified_at->toIso8601String(),
        ]);
    }

    /**
     * Send phone OTP.
     */
    public function sendPhoneOtp(Request $request)
    {
        $user = $request->user();

        if ($user->phone_verified_at) {
            return response()->json(['message' => 'Phone already verified.'], 422);
        }

        if (!$user->phone) {
            return response()->json(['message' => 'No phone number on file.'], 422);
        }

        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $cacheKey = "phone_otp_{$user->id}";

        // Rate limit: 1 OTP per 60 seconds
        if (Cache::has("{$cacheKey}_cooldown")) {
            return response()->json(['message' => 'Please wait before requesting a new code.'], 429);
        }

        Cache::put($cacheKey, $code, now()->addMinutes(10));
        Cache::put("{$cacheKey}_cooldown", true, now()->addSeconds(60));

        // TODO: Integrate SMS gateway (Twilio, Africa's Talking, etc.)
        // For now, log the OTP for testing
        Log::info("Phone OTP for user {$user->id} ({$user->phone}): {$code}");

        return response()->json(['message' => 'Verification code sent to your phone.']);
    }

    /**
     * Verify phone OTP.
     */
    public function verifyPhone(Request $request)
    {
        $request->validate(['code' => 'required|string|size:6']);

        $user = $request->user();

        if ($user->phone_verified_at) {
            return response()->json(['message' => 'Phone already verified.'], 422);
        }

        $cacheKey = "phone_otp_{$user->id}";
        $storedCode = Cache::get($cacheKey);

        if (!$storedCode || $storedCode !== $request->code) {
            return response()->json(['message' => 'Invalid or expired verification code.'], 422);
        }

        $user->phone_verified_at = now();
        $user->save();

        Cache::forget($cacheKey);

        return response()->json([
            'message' => 'Phone verified successfully.',
            'phone_verified_at' => $user->phone_verified_at->toIso8601String(),
        ]);
    }
}
