<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('provider_locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('address')->nullable();
            // Use geography for spatial data (Latitude/Longitude)
            // SRID 4326 is standard for GPS coordinates
            $table->geography('coordinates', subtype: 'point', srid: 4326); 
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            // Add spatial index for efficient querying
            if (DB::getDriverName() !== 'sqlite') {
                $table->spatialIndex('coordinates');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('provider_locations');
    }
};
