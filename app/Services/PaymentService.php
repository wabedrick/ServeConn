<?php

namespace App\Services;

use App\Models\User;
use Stripe\StripeClient;

class PaymentService
{
    protected $stripe;

    public function __construct()
    {
        $this->stripe = new StripeClient(config('cashier.secret'));
    }

    public function authorize(User $user, int $amount, string $paymentMethodId, string $description)
    {
        // Ensure customer exists
        $user->createOrGetStripeCustomer();

        // Create Payment Intent (Authorize)
        return $user->charge(
            $amount,
            $paymentMethodId,
            [
                'capture_method' => 'manual',
                'description' => $description,
            ]
        );
    }

    public function capture(string $paymentIntentId)
    {
        return $this->stripe->paymentIntents->capture($paymentIntentId, []);
    }
}
