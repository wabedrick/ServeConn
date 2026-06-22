<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\ProviderLocation;
use App\Models\ProviderProfile;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ProviderSearchTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Seed necessary data if required, or handled in tests
    }

    private function createProvider($name, $lat, $lng, $experience = 1, $hourlyRate = 50)
    {
        $user = User::factory()->create([
            'name' => $name,
            'role' => 'provider',
        ]);

        ProviderLocation::create([
            'user_id' => $user->id,
            'address' => 'Test Address',
            // Simple approach: bypass raw spatial insert if problematic in sqlite testing often used, 
            // but for mysql/spatial DBs in testing we might need DB::raw
            // Assuming the app uses a DB that supports these functions for testing.
            // If testing environment is SQLite, ST_Distance_Sphere is not available.
            // We will assume the testing environment is compatible (MySQL/Postgres with extensions).
            // For safety in this test generator, we'll try to use a raw query update.
        ]);
        
        // Manually update coordinates using DB raw to ensure spatial data is set correct if using MySQL
        if (DB::connection()->getDriverName() !== 'sqlite') {
            DB::statement("UPDATE provider_locations SET coordinates = Point(?, ?) WHERE user_id = ?", [$lng, $lat, $user->id]);
        }


        ProviderProfile::create([
            'user_id' => $user->id,
            'experience_years' => $experience,
            'hourly_rate' => $hourlyRate,
            'bio' => 'Test Bio',
        ]);

        return $user;
    }

    public function test_search_returns_providers_sorted_by_distance_by_default()
    {
        if (DB::connection()->getDriverName() === 'sqlite') {
            $this->markTestSkipped('SQLite does not support spatial distance sorting.');
        }

        // Reference point: 0, 0
        $userNear = $this->createProvider('Near', 0.1, 0.1); 
        $userFar = $this->createProvider('Far', 1.0, 1.0);

        $response = $this->getJson('/api/providers?lat=0&lng=0');

        $response->assertStatus(200);
        $data = $response->json('data');

        $this->assertEquals($userNear->name, $data[0]['name']);
        $this->assertEquals($userFar->name, $data[1]['name']);
        $this->assertArrayHasKey('distance_meters', $data[0]['location']);
        $this->assertTrue($data[0]['location']['distance_meters'] < $data[1]['location']['distance_meters']);
    }

    public function test_search_can_sort_by_rating()
    {
        $userLow = $this->createProvider('Low Rated', 0.1, 0.1);
        $userHigh = $this->createProvider('High Rated', 0.2, 0.2); // Slightly further, but better rated

        // Add reviews
        Review::create([
            'reviewee_id' => $userLow->id,
            'reviewer_id' => User::factory()->create()->id, 
            'booking_id' => 1, // Dummy
            'rating' => 1,
            'comment' => 'Bad'
        ]);

        Review::create([
            'reviewee_id' => $userHigh->id,
            'reviewer_id' => User::factory()->create()->id,
            'booking_id' => 2, // Dummy
            'rating' => 5,
            'comment' => 'Good'
        ]);

        $response = $this->getJson('/api/providers?lat=0&lng=0&sort_by=rating');

        $response->assertStatus(200);
        $data = $response->json('data');

        $this->assertEquals('High Rated', $data[0]['name']); // Should be first
        $this->assertEquals('Low Rated', $data[1]['name']);
        $this->assertEquals(5, $data[0]['rating']);
    }

    public function test_search_can_sort_by_experience()
    {
        $userJunior = $this->createProvider('Junior', 0.1, 0.1, 1); // 1 year
        $userSenior = $this->createProvider('Senior', 0.2, 0.2, 10); // 10 years

        $response = $this->getJson('/api/providers?lat=0&lng=0&sort_by=experience');

        $response->assertStatus(200);
        $data = $response->json('data');

        $this->assertEquals('Senior', $data[0]['name']);
        $this->assertEquals('Junior', $data[1]['name']);
    }

    public function test_search_can_sort_by_price()
    {
        $userExpensive = $this->createProvider('Expensive', 0.1, 0.1, 5, 100);
        $userCheap = $this->createProvider('Cheap', 0.2, 0.2, 5, 20);

        $response = $this->getJson('/api/providers?lat=0&lng=0&sort_by=price');

        $response->assertStatus(200);
        $data = $response->json('data');

        $this->assertEquals('Cheap', $data[0]['name']); // Ascending order
        $this->assertEquals('Expensive', $data[1]['name']);
    }
}
