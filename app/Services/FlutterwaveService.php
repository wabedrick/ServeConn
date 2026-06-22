<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class FlutterwaveService
{
    protected $baseUrl = 'https://api.flutterwave.com/v3';
    protected $secretKey;

    public function __construct()
    {
        $this->secretKey = config('services.flutterwave.secret_key');
    }

    /**
     * Initialize a payment transaction
     */
    public function initializePayment(array $data)
    {
        // Generate a unique transaction reference if not provided
        if (!isset($data['tx_ref'])) {
            $data['tx_ref'] = 'tx_' . Str::random(16);
        }

        $response = Http::withToken($this->secretKey)
            ->post("{$this->baseUrl}/payments", $data);

        if ($response->successful()) {
            return $response->json();
        }

        throw new \Exception('Flutterwave Initialization Failed: ' . $response->body());
    }

    /**
     * Verify a transaction by transaction ID
     */
    public function verifyTransaction(string $transactionId)
    {
        $response = Http::withToken($this->secretKey)
            ->get("{$this->baseUrl}/transactions/{$transactionId}/verify");

        if ($response->successful()) {
            return $response->json();
        }

        throw new \Exception('Flutterwave Verification Failed: ' . $response->body());
    }
}
