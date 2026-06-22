<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class ProviderLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'address',
        'is_active',
        // coordinates is usually not fillable directly if using spatial types without cast/mutator, 
        // but we can handle it via raw queries or mutators.
    ];

    /**
     * Hide binary spatial columns from JSON serialization
     * to prevent "Malformed UTF-8" errors.
     */
    protected $hidden = [
        'coordinates',
    ];

    /**
     * Scope a query to find nearest providers.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @param float $lat
     * @param float $lng
     * @param int $maxDistanceInMeters
     * @return \Illuminate\Database\Eloquent\Builder
     */

    /**
     * Scope a query to include distance calculation.
     * 
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @param float $lat
     * @param float $lng
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeWithComputedDistance($query, $lat, $lng)
    {
        if (DB::connection()->getDriverName() === 'sqlite') {
            return $query->select('*')->selectRaw('0 as distance');
        }

        return $query->select('provider_locations.*')
            ->selectRaw("ST_Distance_Sphere(coordinates, ST_GeomFromText(?, 4326)) as distance", ["POINT($lng $lat)"]);
    }

    /**
     * Scope a query to find nearest providers.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @param float $lat
     * @param float $lng
     * @param int $maxDistanceInMeters
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeNearest($query, $lat, $lng, $maxDistanceInMeters = 50000)
    {
        if (DB::connection()->getDriverName() === 'sqlite') {
            return $query->withComputedDistance($lat, $lng);
        }

        return $query->withComputedDistance($lat, $lng)
            ->whereRaw('ST_Distance_Sphere(coordinates, ST_GeomFromText(?, 4326)) <= ?', ["POINT($lng $lat)", $maxDistanceInMeters])
            ->orderBy('distance');
    }



    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
