<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProviderProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'bio',
        'experience_years',
        'hourly_rate',
        'currency',
        'verification_status',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
