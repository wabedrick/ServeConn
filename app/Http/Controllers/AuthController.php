<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    /**
     * Register a new user.
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => ['required', 'confirmed', Password::min(8)],
            'role' => 'required|in:customer,provider',
            'phone' => 'required|string|max:20',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'phone' => $validated['phone'],
        ]);

        $token = $user->createToken('auth-token')->plainTextToken;

        // Auto-send OTPs for both email and phone
        $this->sendOtpForUser($user, 'email');
        $this->sendOtpForUser($user, 'phone');

        return response()->json([
            'user' => $this->userPayload($user),
            'token' => $token,
        ], 201);
    }

    /**
     * Login user and return token.
     */
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid credentials.',
            ], 401);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user' => $this->userPayload($user),
            'token' => $token,
        ]);
    }

    /**
     * Logout (revoke current token).
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    /**
     * Get authenticated user.
     */
    public function me(Request $request)
    {
        $user = $request->user();
        
        // Load provider profile if provider
        if ($user->role === 'provider') {
            $user->load(['providerProfile', 'providerLocation', 'services']);
        }

        return response()->json($user);
    }

    /**
     * Update profile.
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'nullable|string|max:20',
            'avatar_url' => 'nullable|string|max:500',
            // Provider-specific
            'bio' => 'nullable|string|max:1000',
            'hourly_rate' => 'nullable|numeric|min:0',
            'currency' => 'nullable|in:USD,UGX',
            'service_ids' => 'nullable|array',
            'service_ids.*' => 'integer|exists:categories,id',
            'lat' => 'nullable|numeric|between:-90,90',
            'lng' => 'nullable|numeric|between:-180,180',
            'address' => 'nullable|string|max:500',
        ]);

        $user->update(array_filter([
            'name' => $validated['name'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'avatar_url' => $validated['avatar_url'] ?? null,
        ]));

        // Update provider profile if applicable
        if ($user->role === 'provider') {
            if (isset($validated['bio']) || isset($validated['hourly_rate']) || isset($validated['currency'])) {
                $user->providerProfile()->updateOrCreate(
                    ['user_id' => $user->id],
                    array_filter([
                        'bio' => $validated['bio'] ?? null,
                        'hourly_rate' => $validated['hourly_rate'] ?? null,
                        'currency' => $validated['currency'] ?? null,
                    ])
                );
            }

            // Sync selected service categories
            if (isset($validated['service_ids'])) {
                $user->services()->sync($validated['service_ids']);
            }

            // Update provider location
            if (isset($validated['lat']) && isset($validated['lng'])) {
                $lat = $validated['lat'];
                $lng = $validated['lng'];
                $address = $validated['address'] ?? null;

                $existing = \App\Models\ProviderLocation::where('user_id', $user->id)->first();
                if ($existing) {
                    \Illuminate\Support\Facades\DB::statement(
                        "UPDATE provider_locations SET coordinates = ST_GeomFromText(?, 4326), address = ?, updated_at = NOW() WHERE user_id = ?",
                        ["POINT($lng $lat)", $address, $user->id]
                    );
                } else {
                    \Illuminate\Support\Facades\DB::statement(
                        "INSERT INTO provider_locations (user_id, coordinates, address, is_active, created_at, updated_at) VALUES (?, ST_GeomFromText(?, 4326), ?, true, NOW(), NOW())",
                        [$user->id, "POINT($lng $lat)", $address]
                    );
                }
            }
        }

        $user->load(['providerProfile', 'providerLocation', 'services']);

        return response()->json($user);
    }

    /**
     * Helper: build user payload with verification fields.
     */
    private function userPayload(User $user): array
    {
        $data = $user->toArray();
        $data['email_verified_at'] = $user->email_verified_at?->toIso8601String();
        $data['phone_verified_at'] = $user->phone_verified_at?->toIso8601String();
        return $data;
    }

    /**
     * Helper: generate and send OTP for a user.
     */
    private function sendOtpForUser(User $user, string $type): void
    {
        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $cacheKey = "{$type}_otp_{$user->id}";

        Cache::put($cacheKey, $code, now()->addMinutes(10));
        Cache::put("{$cacheKey}_cooldown", true, now()->addSeconds(60));

        if ($type === 'email') {
            try {
                Mail::raw("Your ServCon verification code is: {$code}", function ($message) use ($user) {
                    $message->to($user->email)->subject('ServCon - Email Verification Code');
                });
            } catch (\Exception $e) {
                Log::warning("Failed to send email OTP: {$e->getMessage()}");
            }
            Log::info("Email OTP for user {$user->id} ({$user->email}): {$code}");
        } else {
            // TODO: SMS gateway integration
            Log::info("Phone OTP for user {$user->id} ({$user->phone}): {$code}");
        }
    }
}
