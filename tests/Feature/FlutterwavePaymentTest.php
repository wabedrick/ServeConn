<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Booking;
use App\Models\Category;
use App\Models\ProviderAvailability;
use App\Services\FlutterwaveService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Mockery;

class FlutterwavePaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_booking_creation_verifies_flutterwave_payment()
    {
        // 1. Setup Data
        $provider = User::factory()->create(['role' => 'provider']);
        $customer = User::factory()->create(['role' => 'customer']);
        $category = Category::factory()->create();

        ProviderAvailability::create([
            'provider_id' => $provider->id,
            'day_of_week' => 1, // Monday
            'start_time' => '09:00',
            'end_time' => '17:00'
        ]);

        $scheduledAt = now()->next('Monday')->setTime(10, 0);

        // 2. Mock FlutterwaveService
        $mockFlutterwave = Mockery::mock(FlutterwaveService::class);
        
        // Expect verification call
        $mockFlutterwave->shouldReceive('verifyTransaction')
            ->once()
            ->with('123456')
            ->andReturn([
                'status' => 'success',
                'data' => [
                    'status' => 'successful',
                    'amount' => 1000,
                    'tx_ref' => 'tx_ref_123'
                ]
            ]);

        $this->app->instance(FlutterwaveService::class, $mockFlutterwave);

        // 3. Execute Request
        $response = $this->actingAs($customer)->postJson('/api/bookings', [
            'provider_id' => $provider->id,
            'service_category_id' => $category->id,
            'scheduled_at' => $scheduledAt->toDateTimeString(),
            'booking_mode' => 'home_visit',
            'tx_ref' => 'tx_ref_123',
            'transaction_id' => '123456'
        ]);

        // 4. Assertions
        $response->assertStatus(201);
        $response->assertJsonPath('data.payment_status', 'paid');
        $response->assertJsonPath('data.payment_intent_id', 'tx_ref_123');
        
        $this->assertDatabaseHas('bookings', [
            'customer_id' => $customer->id,
            'payment_status' => 'paid',
            'payment_intent_id' => 'tx_ref_123'
        ]);
    }

    public function test_booking_fails_if_payment_verification_fails()
    {
        $provider = User::factory()->create(['role' => 'provider']);
        $customer = User::factory()->create(['role' => 'customer']);
        $category = Category::factory()->create();

        ProviderAvailability::create([
            'provider_id' => $provider->id,
            'day_of_week' => 1, 
            'start_time' => '09:00',
            'end_time' => '17:00'
        ]);

        $scheduledAt = now()->next('Monday')->setTime(10, 0);

        // Mock Service Failure
        $mockFlutterwave = Mockery::mock(FlutterwaveService::class);
        $mockFlutterwave->shouldReceive('verifyTransaction')
            ->once()
            ->with('bad_id')
            ->andReturn([
                'status' => 'error',
                'message' => 'Transaction not found'
            ]);

        $this->app->instance(FlutterwaveService::class, $mockFlutterwave);

        $response = $this->actingAs($customer)->postJson('/api/bookings', [
            'provider_id' => $provider->id,
            'service_category_id' => $category->id,
            'scheduled_at' => $scheduledAt->toDateTimeString(),
            'booking_mode' => 'home_visit',
            'tx_ref' => 'tx_ref_bad',
            'transaction_id' => 'bad_id'
        ]);

        $response->assertStatus(422);
        $response->assertJson(['message' => 'Payment verification failed.']);
        
        $this->assertDatabaseCount('bookings', 0);
    }
}
