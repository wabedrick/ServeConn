<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_id',
        'provider_id',
        'service_category_id',
        'scheduled_at',
        'status',
        'payment_status',
        'payment_intent_id',
        'booking_mode',
        'notes',
        'location_coordinates', // Special handling might be needed
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
    ];

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function provider()
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'service_category_id');
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }

    public function meeting()
    {
        return $this->hasOne(Meeting::class);
    }

    public function review()
    {
        return $this->hasOne(Review::class);
    }
}
