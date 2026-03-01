# Manual Testing Guide - LensUp Platform

This guide provides step-by-step instructions for manually testing the LensUp platform end-to-end.

## Prerequisites
- All backend services running (check ports 8081, 8082, 8083, 8084, 8085, 8087, 8088, 8089)
- Frontend running on port 8086
- PostgreSQL database running with "Lensup" database

## Test User Credentials
**Test Password for all users:** `Test@1234`

### Sample Client Accounts
- rahul.kapoor@test.com
- priya.sharma@test.com
- amit.patel@test.com

### Sample Photographer Accounts
- arjun.photo@lensup.com
- nisha.photo@lensup.com  
- rajesh.photo@lensup.com

---

## Test Case 1: User Registration (Not Yet Implemented)
**Status:** ❌ Backend exists, frontend not connected

**Expected Flow:**
1. Navigate to `/register`
2. Fill in:
   - First Name
   - Last Name
   - Email
   - Password
   - Role (Client/Photographer)
3. Click "Sign Up"
4. Should receive JWT token
5. Redirect to appropriate dashboard

**Current Issue:** Frontend not connected to `/api/v1/auth/register`

**Manual Test via API:**
```bash
curl -X POST http://localhost:8089/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test.user@example.com",
    "password": "Test@1234",
    "role": "CLIENT"
  }'
```

---

## Test Case 2: User Login (Not Yet Implemented)
**Status:** ❌ Backend exists, frontend not connected

**Expected Flow:**
1. Navigate to `/login`
2. Enter email and password
3. Click "Sign In"
4. Receive JWT token
5. Store in localStorage
6. Redirect to dashboard

**Current Issue:** Frontend not connected to `/api/v1/auth/login`

**Manual Test via API:**
```bash
curl -X POST http://localhost:8089/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rahul.kapoor@test.com",
    "password": "Test@1234"
  }'
```

---

## Test Case 3: Browse Photographers
**Status:** ⚠️ Using mock data, not integrated with backend

**Steps:**
1. Navigate to `/browse`
2. See list of photographers
3. Click on photographer card
4. Should navigate to photographer profile

**Current Behavior:** Shows 12 hardcoded photographers

**Expected After Fix:** 
- Dynamic data from `/api/photographers` endpoint
- Filters for location, specialty, price
- Search functionality

**Manual Test Backend:**
```bash
curl http://localhost:8089/api/photographers
```

---

## Test Case 4: Create Booking Request
**Status:** ✅ Partially Working (needs authentication)

**Steps:**
1. Navigate to `/booking-request`
2. Select photographer from dropdown (real backend data ✅)
3. Fill in booking details:
   - Event Type
   - Event Date
   - Event Time
   - Location
   - Additional Notes
4. Click "Submit Booking Request"

**Expected Result:** Booking created successfully

**Current Issues:**
- No authentication, uses mock client ID
- Event time field mismatch (frontend sends `eventTime`, backend expects `start_time`)

**Verify Backend:**
```bash
# Get all bookings
curl http://localhost:8089/api/bookings/my

# Should see newly created booking
```

---

## Test Case 5: View Client Dashboard
**Status:** ✅ Working with mock user ID

**Steps:**
1. Navigate to `/client-dashboard`
2. View tabs: All Bookings, Upcoming, Completed
3. Click "Cancel Booking" on pending booking

**Expected Result:** 
- See list of bookings from backend ✅
- Can filter by tab ✅
- Can cancel bookings ✅

**Current Issues:**
- Uses mock user ID (no real authentication)
- Can access any user's bookings by changing mock ID

---

## Test Case 6: Feed Page
**Status:** ✅ Integrated with backend

**Steps:**
1. Navigate to `/feed`
2. Scroll through posts
3. Click like button on a post
4. Add a comment

**Expected Result:**
- Posts load from backend ✅
- Like count increments ✅
- Comments can be added ✅

**Current Issues:**
- No authentication (mock user ID)
- No image upload for new posts
- No infinite scroll/pagination

**ManualTest Backend:**
```bash
# Get feed
curl http://localhost:8089/api/v1/feed

# Like a post
curl -X POST http://localhost:8089/api/v1/feed/posts/{postId}/like

# Add comment
curl -X POST http://localhost:8089/api/v1/feed/posts/{postId}/comments \
  -H "Content-Type: application/json" \
  -d '{"content": "Great photo!"}'
```

---

## Test Case 7: Reels Page
**Status:** ✅ Integrated with backend

**Steps:**
1. Navigate to `/reels`
2. Swipe between reels (arrows or swipe gesture)
3. Click like button
4. Click save button
5. View automatically tracked

**Expected Result:**
- Reels load from backend ✅
- Like/save actions work ✅
- View count increments ✅
- Smooth transitions ✅

**Current Issues:**
- No authentication
- No video upload for new reels
- No comments UI (backend supports it)

**Manual Test Backend:**
```bash
# Get reels
curl http://localhost:8089/api/v1/reels

# Like a reel
curl -X POST http://localhost:8089/api/v1/reels/{reelId}/like

# Track view
curl -X POST http://localhost:8089/api/v1/reels/{reelId}/view
```

---

## Test Case 8: Photographer Dashboard
**Status:** ✅ Integrated with backend

**Steps:**
1. Navigate to `/photographer-dashboard`
2. View tabs: Overview, Profile, Portfolio, Bookings, Calendar, Analytics
3. **Overview Tab:**
   - See statistics (ratings, bookings, etc.)
   - View pending booking requests
   - See recent reviews
4. **Profile Tab:**
   - Edit first name, last name, phone
   - Update bio
   - Click "Save Changes"
5. **Bookings Tab:**
   - View all booking requests
   - Click "Accept" on pending booking
   - Click "Decline" on pending booking
6. **Analytics Tab:**
   - View rating distribution
   - See booking rate statistics

**Expected Result:**
- All data loads from backend ✅
- Can update profile ✅
- Can accept/decline bookings ✅
- Statistics display correctly ✅

**Current Issues:**
- No authentication
- Portfolio and Calendar tabs not integrated
- No image upload for profile picture

**Manual Test Backend:**
```bash
# Get user profile
curl http://localhost:8089/api/users/me

# Update profile
curl -X PUT http://localhost:8089/api/users/me \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Updated",
    "lastName": "Name",
    "phone": "+91 9876543210",
    "bio": "Updated bio"
  }'

# Get photographer's bookings
curl http://localhost:8089/api/bookings/my

# Confirm booking
curl -X PUT http://localhost:8089/api/bookings/{bookingId}/confirm

# Get reviews
curl http://localhost:8089/api/reviews/photographer/{photographerId}

# Get review statistics
curl http://localhost:8089/api/reviews/photographer/{photographerId}/stats
```

---

## Test Case 9: Create Review
**Status:** ⚠️ Backend ready, no frontend UI

**Expected Flow:**
1. After completed booking, client can leave review
2. Rate 1-5 stars
3. Write comment
4. Submit review

**No UI Implemented**

**Manual Test Backend:**
```bash
curl -X POST http://localhost:8089/api/reviews \
  -H "Content-Type: application/json" \
  -d '{
    "photographerId": "p1000000-0000-0000-0000-000000000001",
    "rating": 5,
    "comment": "Excellent photographer! Captured every moment perfectly.",
    "bookingId": null
  }'
```

---

## Test Case 10: View Photographer Reviews
**Status:** ✅ Backend integrated in photographer dashboard

**Steps:**
1. Navigate to `/photographer-dashboard`
2. View "Overview" tab
3. Scroll to "Recent Reviews" section

**Expected Result:**
- Reviews display with star ratings ✅
- See client names and comments ✅
- Shows creation date ✅

**Current Issues:**
- Limited to 3 reviews in overview
- No separate reviews page
- No pagination

---

## Database Verification Queries

### Check users count:
```sql
SELECT role, COUNT(*) FROM users GROUP BY role;
```

### Check photographers:
```sql
SELECT id, name, city, rating FROM photographers LIMIT 10;
```

### Check bookings:
```sql
SELECT id, event_type, status, event_date FROM bookings ORDER BY created_at DESC LIMIT 10;
```

### Check reviews:
```sql
SELECT photographer_id, rating, comment FROM reviews LIMIT 10;
```

### Check feed posts:
```sql
SELECT id, caption, likes_count, comments_count FROM posts ORDER BY created_at DESC LIMIT 10;
```

### Check reels:
```sql
SELECT id, caption, views_count, likes_count FROM reels ORDER BY created_at DESC LIMIT 10;
```

---

## Known Limitations & Workarounds

### 1. No Authentication
**Workaround:** Services use mock user IDs
- Booking service: Uses hardcoded client/photographer IDs
- Feed/Reels: Uses mock user ID
- Profile: Uses mock user ID

### 2. UUID vs BIGINT Mismatch
**Workaround:** Cannot easily create relationships between auth users and other entities
- Must manually ensure IDs match when testing
- Seed script partially works but with errors

### 3. No File Upload
**Workaround:** Use image URLs
- Profile pictures: Use placeholder URLs
- Feed images: Use external image URLs
- Portfolio: Use sample image URLs

### 4. No Payment Integration
**Workaround:** Bookings confirmed without payment
- Payment status not tracked
- No refund flow

---

## API Endpoint Quick Reference

### Auth Service (Port 8081)
- POST `/api/v1/auth/register` - Register new user
- POST `/api/v1/auth/login` - Login user
- GET `/api/v1/auth/me` - Get current user

### Photographer Service (Port 8087)
- GET `/api/photographers` - List all photographers
- GET `/api/photographers/{id}` - Get photographer details
- GET `/api/photographers/search` - Search photographers

### Booking Service (Port 8083)
- POST `/api/bookings` - Create booking
- GET `/api/bookings/my` - Get my bookings
- GET `/api/bookings/upcoming` - Get upcoming bookings
- PUT `/api/bookings/{id}/confirm` - Confirm booking
- PUT `/api/bookings/{id}/cancel` - Cancel booking

### Feed Service (Port 8084)
- GET `/api/v1/feed` - Get feed posts
- POST `/api/v1/feed/posts` - Create post
- POST `/api/v1/feed/posts/{id}/like` - Like post
- DELETE `/api/v1/feed/posts/{id}/unlike` - Unlike post
- POST `/api/v1/feed/posts/{id}/comments` - Add comment

### Reel Service (Port 8085)
- GET `/api/v1/reels` - Get reels
- POST `/api/v1/reels` - Create reel
- POST `/api/v1/reels/{id}/like` - Like reel
- POST `/api/v1/reels/{id}/save` - Save reel
- POST `/api/v1/reels/{id}/view` - Track view

### User Profile Service (Port 8082)
- GET `/api/users/me` - Get my profile
- PUT `/api/users/me` - Update my profile
- GET `/api/users/{id}` - Get user profile by ID

### Review Service (Port 8088)
- POST `/api/reviews` - Create review
- GET `/api/reviews/photographer/{id}` - Get photographer reviews
- GET `/api/reviews/photographer/{id}/stats` - Get review statistics
- GET `/api/reviews/my-reviews` - Get my reviews
- PUT `/api/reviews/{id}` - Update review
- DELETE `/api/reviews/{id}` - Delete review

### API Gateway (Port 8089)
All endpoints accessible through gateway with `/api/` prefix

---

## Success Criteria Checklist

- [ ] User can register and login
- [x] User can browse photographers (mock data)
- [x] User can create booking request
- [x] User can view their bookings
- [x] User can cancel bookings
- [x] User can view and interact with feed
- [x] User can view and interact with reels
- [x] Photographer can view dashboard
- [x] Photographer can update profile
- [x] Photographer can accept/decline bookings
- [x] Photographer can view reviews and statistics
- [ ] User can upload images
- [ ] User can make payments
- [ ] Real-time notifications work
- [ ] Search and filters work
- [ ] Authentication protects all endpoints

**Overall: 11/15 features working (73%)**

---

## Next Testing Phase

After implementing authentication and fixing P0 issues, retest:
1. Full authentication flow
2. Authorization (users can only access their data)
3. File upload functionality
4. Payment processing
5. Real-time features
6. Mobile responsiveness
7. Performance under load
8. Security testing

---

**Test Status:** Initial testing complete ✅  
**Report Generated:** February 17, 2026  
**Comprehensive findings documented in:** E2E_TESTING_REPORT.md
