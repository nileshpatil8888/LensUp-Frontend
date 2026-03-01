# Home Page Dynamic Integration - Implementation Summary

## Overview
The home page has been updated to fetch data dynamically from the backend APIs instead of using static mock data.

## Changes Made

### 1. New Files Created

#### `src/types/photographer.types.ts`
- TypeScript interfaces matching backend DTOs
- `PhotographerCardResponse` - Individual photographer data
- `StatsResponse` - Platform statistics
- `PaginatedPhotographersResponse` - Paginated photographer list
- `Category` enum matching backend categories

#### `src/services/photographer.service.ts`
- Service class for photographer API calls
- Methods:
  - `searchPhotographers()` - Search with filters and pagination
  - `getPhotographerById()` - Get single photographer details
  - `getStats()` - Get platform statistics
  - `getFeaturedPhotographers()` - Get top 6 photographers for home page

### 2. Updated Files

#### `src/pages/Index.tsx`
**Changes:**
- Added state management with `useState` for:
  - Platform statistics
  - Featured photographers list
  - Loading states
  - Error states

- Added `useEffect` hooks to fetch data on component mount:
  - Fetch platform stats for hero section
  - Fetch featured photographers

- Updated `HeroSection` component:
  - Accepts `stats` and `isLoading` props
  - Displays dynamic statistics from backend
  - Shows loading skeletons while fetching
  - Falls back to static data if API fails

- Updated `FeaturedSection` component:
  - Accepts `photographers`, `isLoading`, and `error` props
  - Displays dynamic photographer cards from backend
  - Shows loading skeletons (6 cards) while fetching
  - Displays error state with retry button
  - Shows empty state if no photographers found
  - Maps backend data to PhotographerCard props correctly

#### `.env`
- Changed `VITE_API_BASE_URL` from `http://localhost:8081` (auth service) to `http://localhost:8089` (API Gateway)
- This ensures all API calls are routed through the gateway

## API Endpoints Used

### Photographer Service (via Gateway)
```
GET http://localhost:8089/api/photographers/stats
Response: { averageRating, totalPhotographers, totalBookings }

GET http://localhost:8089/api/photographers?size=6&page=0&minRating=4.5
Response: { content: [...], totalElements, totalPages, size, number }
```

## Testing Instructions

### 1. Ensure Backend Services are Running

**Required Services:**
- API Gateway (port 8089)
- Photographer Service (port 8087)
- Database with photographer data

**Start Backend:**
```bash
cd LensUp-Backend
# Make sure services are running
# Gateway should be accessible at http://localhost:8089
```

### 2. Verify Backend APIs

Test photographer service through gateway:
```bash
# Get stats
curl http://localhost:8089/api/photographers/stats

# Get photographers
curl "http://localhost:8089/api/photographers?size=6&page=0"
```

### 3. Start Frontend

```bash
cd LensUp-Frontend
npm install  # if not already done
npm run dev
```

### 4. Test Home Page

Navigate to `http://localhost:5173` (or your frontend port)

**Expected Behavior:**

1. **Hero Section Stats:**
   - Loading: Shows pulsing skeleton loaders
   - Success: Displays real stats (avg rating, photographer count, booking count)
   - Fallback: Shows default static values if API fails

2. **Featured Photographers Section:**
   - Loading: Shows 6 pulsing card skeletons
   - Success: Displays 6 photographer cards with real data
   - Error: Shows error message with retry button
   - Empty: Shows "No photographers found" message

### 5. Check Browser Console

Monitor console for:
- API request logs
- Any error messages
- Data fetching status

## Error Handling

The implementation includes graceful degradation:

1. **Stats API Fails:** Falls back to hardcoded values (4.9 rating, 5,000+ photographers, 50k+ bookings)
2. **Photographers API Fails:** Shows error message with retry button
3. **Network Issues:** Loading states prevent broken UI
4. **Empty Results:** Shows appropriate empty state message

## Data Transformation

Backend data is transformed to match frontend component props:

```typescript
// Backend Response
{
  id: "uuid",
  name: "Arjun Mehta",
  city: "Mumbai",
  state: "Maharashtra",
  rating: 4.9,
  totalReviews: 214,
  startingPrice: 25000,
  maxPrice: 150000,
  categories: ["WEDDING", "PRE_WEDDING"],
  profileImageUrl: "https://..."
}

// Frontend Props
{
  id: "uuid",
  name: "Arjun Mehta",
  location: "Mumbai, Maharashtra",  // Combined city + state
  specialty: "Wedding",              // First category, formatted
  rating: 4.9,
  reviewCount: 214,                  // totalReviews
  priceRange: "₹25,000–₹1,50,000",  // Formatted with rupee symbol
  image: "https://..."               // profileImageUrl
}
```

## Performance Considerations

- API calls are made only once on component mount
- Loading states prevent layout shifts
- Images are lazy-loaded
- Skeleton loaders maintain layout during loading

## Future Enhancements

1. **Add React Query:**
   - Caching for better performance
   - Automatic refetching
   - Better error handling

2. **Add Retry Logic:**
   - Automatic retry on failure
   - Exponential backoff

3. **Add More Filters:**
   - Filter by category
   - Filter by location
   - Sort options

4. **Add Pagination:**
   - "Load More" button
   - Infinite scroll

5. **Add Real-time Updates:**
   - WebSocket for live stats
   - Automatic refresh

## Known Issues

1. TypeScript may show caching errors - restart TS server if needed
2. API Gateway must be running for requests to work
3. CORS must be configured on backend for cross-origin requests
4. Placeholder image `/placeholder-photographer.jpg` may not exist

## Troubleshooting

### Stats Not Loading
- Check API Gateway is running on port 8089
- Verify photographer service is registered with Eureka
- Check browser console for errors
- Test endpoint directly: `curl http://localhost:8089/api/photographers/stats`

### Photographers Not Loading
- Ensure database has photographer records
- Check photographer service is running on port 8087
- Verify API Gateway routing configuration
- Check CORS configuration on backend

### Images Not Displaying
- Verify `profileImageUrl` in backend data
- Check image URLs are accessible
- Add placeholder image to `/public` folder
- Update fallback image path if needed

## Contact

For questions or issues, check the backend documentation at:
- `LensUp-Backend/QUICK_REFERENCE.md`
- `docs/API_QUICK_REFERENCE.md`
