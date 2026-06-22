<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\ProviderLocation;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Categories
        $blueCollar = [
            'Plumber',
            'Electrician',
            'Cleaner',
            'Mechanic',
            'Carpenter',
            'Painter',
            'Gardener',
            'AC Technician',
            'Welder',
            'Pest Control',
        ];

        $whiteCollar = [
            'Motivational Speaker',
            'Counselor',
            'Consultant',
            'Life Coach',
            'Event Planner',
            'Digital Marketer',
            'Tutor',
        ];

        $categoryModels = [];
        
        foreach ($blueCollar as $name) {
            $categoryModels[$name] = Category::firstOrCreate(
                ['name' => $name],
                ['slug' => \Illuminate\Support\Str::slug($name), 'type' => 'blue_collar']
            );
        }

        foreach ($whiteCollar as $name) {
             $categoryModels[$name] = Category::firstOrCreate(
                ['name' => $name],
                ['slug' => \Illuminate\Support\Str::slug($name), 'type' => 'white_collar']
            );
        }

        $plumber = $categoryModels['Plumber'];
        $electrician = $categoryModels['Electrician'];
        $cleaner = $categoryModels['Cleaner'];
        $mechanic = $categoryModels['Mechanic']; // Available for use
        
        // 2. Create a Customer
        $customer = User::factory()->create([
            'name' => 'Test Customer',
            'email' => 'customer@example.com',
            'password' => Hash::make('password'),
            'role' => 'customer',
        ]);

        // 3. Create Providers with Locations (New York City area for testing)
        
        // Provider A: Central Park (Reference Point)
        $providerA = User::factory()->create([
            'name' => 'Alice Plumber',
            'email' => 'alice@example.com',
            'role' => 'provider',
        ]);
        ProviderProfile::create(['user_id' => $providerA->id, 'bio' => 'Expert Plumber', 'hourly_rate' => 50]);
        $providerA->services()->attach($plumber->id);
        // Insert Location: 40.785091, -73.968285
        DB::statement("INSERT INTO provider_locations (user_id, address, coordinates, is_active, created_at, updated_at) VALUES (?, ?, ST_GeomFromText('POINT(-73.968285 40.785091)', 4326), 1, NOW(), NOW())", [$providerA->id, 'Central Park, NY']);

        // Provider B: Times Square (About 1.5km away)
        $providerB = User::factory()->create([
            'name' => 'Bob Electrician',
            'email' => 'bob@example.com',
            'role' => 'provider',
        ]);
        ProviderProfile::create(['user_id' => $providerB->id, 'bio' => 'Master Electrician', 'hourly_rate' => 80]);
        $providerB->services()->attach($electrician->id);
        // Insert Location: 40.758896, -73.985130
        DB::statement("INSERT INTO provider_locations (user_id, address, coordinates, is_active, created_at, updated_at) VALUES (?, ?, ST_GeomFromText('POINT(-73.985130 40.758896)', 4326), 1, NOW(), NOW())", [$providerB->id, 'Times Square, NY']);

        // Provider C: Brooklyn (Further away, ~10km)
        $providerC = User::factory()->create([
            'name' => 'Charlie Plumber',
            'email' => 'charlie@example.com',
            'role' => 'provider',
        ]);
        ProviderProfile::create(['user_id' => $providerC->id, 'bio' => 'Brooklyn Plumber', 'hourly_rate' => 45]);
        $providerC->services()->attach($plumber->id);
        // Insert Location: 40.678177, -73.944160
        DB::statement("INSERT INTO provider_locations (user_id, address, coordinates, is_active, created_at, updated_at) VALUES (?, ?, ST_GeomFromText('POINT(-73.944160 40.678177)', 4326), 1, NOW(), NOW())", [$providerC->id, 'Brooklyn, NY']);

        // 4. Create a Test Booking
        \App\Models\Booking::create([
            'customer_id' => $customer->id, // User ID 2 (usually, since A=3, B=4, C=5 if created in order. Wait, A created after customer. Customer is likely ID 2 if Categories are 1,2,3? No Categories are separate table.)
            // Users table: 1 (likely seeded by something else? No, we created Customer first).
            // Let's rely on variables.
            'provider_id' => $providerA->id,
            'service_category_id' => $plumber->id,
            'status' => 'confirmed',
            'scheduled_at' => now()->addDays(1),
            'notes' => 'Leaky faucet in kitchen',
        ]);
    }
}
