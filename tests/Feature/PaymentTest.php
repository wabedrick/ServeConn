<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Booking;
use App\Models\Category;
use App\Models\ProviderAvailability;
use App\Services\PaymentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Mockery;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
    }

    public function test_booking_creation_initiates_payment_authorization()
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

        // 2. Mock PaymentService
        $mockPaymentService = Mockery::mock(PaymentService::class);
        
        // Expect authorize call
        $mockPaymentIntent = (object)['id' => 'pi_test_123', 'status' => 'requires_capture'];
        
        $mockPaymentService->shouldReceive('authorize')
            ->once()
            ->withArgs(function ($user, $amount, $paymentMethodId, $description) use ($customer) {
                return $user->id === $customer->id
                    && $amount === 1000
                    && $paymentMethodId === 'pm_test_method';
            })
            ->andReturn($mockPaymentIntent);

        // Bind mock
        $this->app->instance(PaymentService::class, $mockPaymentService);

        // 3. Execute Request
        $response = $this->actingAs($customer)->postJson('/api/bookings', [
            'provider_id' => $provider->id,
            'service_category_id' => $category->id,
            'scheduled_at' => $scheduledAt->toDateTimeString(),
            'payment_method_id' => 'pm_test_method'
        ]);

        // 4. Assertions
        $response->assertStatus(201);
        $response->assertJsonPath('data.payment_status', 'authorized');
        $response->assertJsonPath('data.payment_intent_id', 'pi_test_123');
        
        $this->assertDatabaseHas('bookings', [
            'customer_id' => $customer->id,
            'payment_intent_id' => 'pi_test_123',
            'payment_status' => 'authorized'
        ]);
    }

    public function test_booking_completion_captures_payment()
    {
        // 1. Setup Data
        $provider = User::factory()->create(['role' => 'provider']);
        $customer = User::factory()->create(['role' => 'customer']);
        $category = Category::factory()->create();

        $booking = Booking::create([
            'customer_id' => $customer->id,
            'provider_id' => $provider->id,
            'service_category_id' => $category->id,
            'scheduled_at' => now()->addDay(),
            'status' => 'pending',
            'payment_status' => 'authorized',
            'payment_intent_id' => 'pi_test_capture_123'
        ]);

        // 2. Mock PaymentService for Capture
        $mockPaymentService = Mockery::mock(PaymentService::class);
        
        $mockPaymentService->shouldReceive('capture')
            ->once()
            ->with('pi_test_capture_123')
            ->andReturn((object)['id' => 'pi_test_capture_123', 'status' => 'succeeded']);

        $this->app->instance(PaymentService::class, $mockPaymentService);

        // 3. Execute Request
        $response = $this->actingAs($provider)->postJson("/api/bookings/{$booking->id}/complete");

        // 4. Assertions
        $response->assertStatus(200);
        $response->assertJsonPath('data.status', 'completed');
        
        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'completed',
            'payment_status' => 'captured'
        ]);
    }

    public function test_payment_failure_returns_error()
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
        $mockPaymentService = Mockery::mock(PaymentService::class);
        $mockPaymentService->shouldReceive('authorize')
            ->andThrow(new \Exception('Stripe Error: Card Declined'));

        $this->app->instance(PaymentService::class, $mockPaymentService);

        $response = $this->actingAs($customer)->postJson('/api/bookings', [
            'provider_id' => $provider->id,
            'service_category_id' => $category->id,
            'scheduled_at' => $scheduledAt->toDateTimeString(),
            'payment_method_id' => 'pm_fail'
        ]);

        $response->assertStatus(422);
        $response->assertJson(['message' => 'Payment failed: Stripe Error: Card Declined']);
        
        $this->assertDatabaseCount('bookings', 0);
    }
}
