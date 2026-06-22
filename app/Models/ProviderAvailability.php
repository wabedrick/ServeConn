<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProviderAvailability extends Model
{
    use HasFactory;

    protected $fillable = [
        'provider_id',
        'day_of_week',
        'start_time',
        'end_time',
    ];

    protected $casts = [
        'day_of_week' => 'integer',
        // We don't cast start_time/end_time to datetime because they are just time strings (H:i:s)
        // useful for simple comparison or Carbon::createFromTime
    ];

    public function provider()
    {
        return $this->belongsTo(User::class, 'provider_id');
    }
}
