<?php

namespace App\Http\Controllers;

use App\Http\Requests\SearchProvidersRequest;
use App\Http\Resources\ProviderResource;
use App\Models\Booking;
use App\Models\Category;
use App\Models\ProviderLocation;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ProviderController extends Controller
{
    /**
     * Get all provider categories.
     */
    public function categories()
    {
        return response()->json(Category::select('id', 'name', 'slug', 'type')->get());
    }

    /**
     * Dashboard stats for the authenticated provider.
     */
    public function dashboard(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'provider') {
            return response()->json(['message' => 'Not a provider.'], 403);
        }

        $todayStart = Carbon::today();
        $todayEnd = Carbon::tomorrow();

        // Booking counts
        $pendingCount = Booking::where('provider_id', $user->id)->where('status', 'pending')->count();
        $confirmedCount = Booking::where('provider_id', $user->id)->where('status', 'confirmed')->count();
        $completedCount = Booking::where('provider_id', $user->id)->where('status', 'completed')->count();
        $totalBookings = Booking::where('provider_id', $user->id)->count();

        // Today's schedule
        $todayBookings = Booking::where('provider_id', $user->id)
            ->whereIn('status', ['confirmed', 'pending'])
            ->whereBetween('scheduled_at', [$todayStart, $todayEnd])
            ->with(['customer:id,name,avatar_url,email,phone', 'category:id,name'])
            ->orderBy('scheduled_at')
            ->get();

        // Reviews
        $avgRating = Review::where('reviewee_id', $user->id)->avg('rating');
        $totalReviews = Review::where('reviewee_id', $user->id)->count();
        $recentReviews = Review::where('reviewee_id', $user->id)
            ->with('reviewer:id,name,avatar_url')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'pending_count' => $pendingCount,
            'confirmed_count' => $confirmedCount,
            'completed_count' => $completedCount,
            'total_bookings' => $totalBookings,
            'average_rating' => round($avgRating ?? 0, 1),
            'total_reviews' => $totalReviews,
            'today_bookings' => $todayBookings,
            'recent_reviews' => $recentReviews,
        ]);
    }
    /**
     * Search for providers based on location and category.
     */
    public function index(SearchProvidersRequest $request)
    {
        $validated = $request->validated();
        $lat = $validated['lat'];
        $lng = $validated['lng'];
        $categoryId = $validated['category_id'] ?? null;
        $sortBy = $request->query('sort_by', 'distance'); // Default sort by distance

        // Start with ProviderLocation to get distances
        $query = ProviderLocation::query()
            ->withComputedDistance($lat, $lng)
            ->with(['user.services', 'user.providerProfile']) // Eager load relations
            ->whereHas('user', function ($q) {
                $q->where('role', 'provider');
            });

        // Filter by Category if provided
        if ($categoryId) {
            $query->whereHas('user.services', function ($q) use ($categoryId) {
                $q->where('categories.id', $categoryId);
            });
        }
        
        // Add aggregate for rating sorting (Manual Join to avoid nested withAggregate issues)
        // Join users (implied by provider_locations.user_id) -> reviews (reviewee_id)
        // We need to be careful with grouping when using paginate.
        // Instead of strict join which duplicates rows, use a subquery select.
        
        $query->addSelect([
            'average_rating' => Review::selectRaw('avg(rating)')
                ->whereColumn('reviews.reviewee_id', 'provider_locations.user_id')
                ->limit(1)
        ]);

        // Sorting Logic
        switch ($sortBy) {
            case 'rating':
                $query->orderByDesc('average_rating');
                break;
            case 'experience':
                 // Join profile for experience sorting
                 $query->join('users', 'provider_locations.user_id', '=', 'users.id')
                       ->join('provider_profiles', 'users.id', '=', 'provider_profiles.user_id')
                       ->select('provider_locations.*') // Ensure we keep main table columns + distance
                       ->orderByDesc('provider_profiles.experience_years');
                break;
            case 'price':
                // Join profile for price sorting (cheapest first)
                 $query->join('users', 'provider_locations.user_id', '=', 'users.id')
                       ->join('provider_profiles', 'users.id', '=', 'provider_profiles.user_id')
                       ->select('provider_locations.*')
                       ->orderBy('provider_profiles.hourly_rate');
                break;
            case 'distance':
            default:
                $query->orderBy('distance');
                break;
        }

        // Paginate results
        $locations = $query->paginate(15);
        
        // Transform results
        $users = $locations->getCollection()->map(function ($location) {
            $user = $location->user;
            if ($user) {
                $user->providerLocation = $location; 
                $user->distance = $location->distance;
                $user->average_rating = $location->average_rating; // Attach aggregate
            }
            return $user;
        })->filter();

        return ProviderResource::collection($users)->additional([
            'meta' => [
                'current_page' => $locations->currentPage(),
                'last_page' => $locations->lastPage(),
                'total' => $locations->total(),
            ]
        ]);
    }

    /**
     * Get a specific provider's details.
     */
    public function show(User $provider)
    {
        if (!$provider->isProvider()) {
            abort(404, 'Provider not found.');
        }

        $provider->load(['providerProfile', 'providerLocation', 'services']);
        
        return new ProviderResource($provider);
    }

    /**
     * Get a specific provider's availability.
     */
    public function availability(User $provider)
    {
        if (!$provider->isProvider()) {
            abort(404, 'Provider not found.');
        }

        $availability = \App\Models\ProviderAvailability::where('provider_id', $provider->id)
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();
            
        return response()->json($availability);
    }

    /**
     * Update a specific provider's availability.
     */
    public function updateAvailability(Request $request, User $provider)
    {
        // Ensure the authenticated user is the provider being updated
        if ($request->user()->id !== $provider->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'availability' => 'required|array',
            'availability.*.day_of_week' => 'required|integer|between:0,6',
            'availability.*.start_time' => 'required|date_format:H:i',
            'availability.*.end_time' => 'required|date_format:H:i|after:availability.*.start_time',
        ]);

        return \Illuminate\Support\Facades\DB::transaction(function () use ($provider, $validated) {
            // Clear existing availability
            \App\Models\ProviderAvailability::where('provider_id', $provider->id)->delete();

            // Insert new inputs
            foreach ($validated['availability'] as $slot) {
                \App\Models\ProviderAvailability::create([
                    'provider_id' => $provider->id,
                    'day_of_week' => $slot['day_of_week'],
                    'start_time' => $slot['start_time'],
                    'end_time' => $slot['end_time'],
                ]);
            }

            return response()->json(['message' => 'Availability updated successfully.']);
        });
    }
}
