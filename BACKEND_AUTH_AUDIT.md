# LensUp Backend — Ownership & Role Enforcement Audit

**Audit Date:** 2026-03-01  
**Scope:** All microservices in `LensUp-Backend/`  
**Auditor:** Automated security review

---

## 1. Architecture Overview

### Authentication Flow
- **API Gateway** (port 8089): Routes requests to microservices. No auth filter — just CORS and path-based routing.
- **common-security** module: Provides `JwtAuthenticationFilter` and `BaseSecurityConfig` used by all services.
- JWT tokens contain: `userId` (Long), `email` (subject), `role` (CLIENT or PHOTOGRAPHER).
- The `SecurityUtil` class extracts `userId`, `email`, and `role` from `SecurityContext`.

### Per-Service Security Configs
Each service (except auth) defines its own `SecurityFilterChain`, overriding the base. All use JWT filter + stateless sessions.

| Service | Config Class | Public GETs | All Other Auth? |
|---|---|---|---|
| auth-service | `SecurityConfig` | All `/api/v1/auth/**` public | N/A |
| user-profile-service | `BaseSecurityConfig` (imported) | **NONE — all requests require JWT** | Yes |
| booking-service | `BookingSecurityConfig` | None | All endpoints require JWT |
| feed-service | `FeedSecurityConfig` | GET `/api/v1/feed/**` public | POST/PUT/DELETE require JWT |
| reel-service | `ReelSecurityConfig` | GET `/api/v1/reels/**` public | POST/PUT/DELETE require JWT |
| photographer-service | `PhotographerSecurityConfig` | GET `/api/photographers/**` public | POST/PUT/DELETE require JWT |
| review-service | `ReviewSecurityConfig` | GET `/api/reviews/photographer/**`, GET `/api/reviews/{id}` | POST/PUT/DELETE + `/my-reviews` require JWT |

---

## 2. Complete Endpoint Inventory

### 2.1 Auth Service (`/api/v1/auth/**`) — ALL PUBLIC

| # | Method | Path | Auth | Role Check | Ownership Check | Notes |
|---|--------|------|------|------------|-----------------|-------|
| 1 | POST | `/api/v1/auth/signin` | None | None | N/A | Public login |
| 2 | POST | `/api/v1/auth/signup` | None | None | N/A | Public registration |
| 3 | GET | `/api/v1/auth/validate` | Token in header (manual) | None | Self only (via token) | Validates own token |
| 4 | POST | `/api/v1/auth/change-password` | Token in header (manual) | None | Self only (via token) | Changes own password |
| 5 | GET | `/api/v1/auth/profile` | Token in header (manual) | None | Self only (via token) | Gets own profile |
| 6 | PUT | `/api/v1/auth/profile` | Token in header (manual) | None | Self only (via token) | Updates own profile |
| 7 | POST | `/api/v1/auth/logout` | Optional token | None | N/A | Logging only |
| 8 | POST | `/api/v1/auth/deactivate` | Token in header (manual) | None | Self only (via token) | Deactivates own account |
| 9 | GET | `/api/v1/auth/health` | None | None | N/A | Health check |

**Notes:** Auth service has its own `SecurityConfig` that marks all `/api/v1/auth/**` as `permitAll()`. Auth endpoints manually extract and validate tokens from headers instead of relying on the JWT filter. This is appropriate since the auth service issues tokens.

---

### 2.2 User Profile Service (`/api/users/**`) — ALL REQUIRE JWT

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | GET | `/api/users/me` | JWT ✅ | None | ✅ Self (via JWT email) | OK |
| 2 | GET | `/api/users/{userId}` | JWT ✅ | None | ❌ **NONE** | ⚠️ Any user can view any profile |
| 3 | GET | `/api/users/email/{email}` | JWT ✅ | None | ❌ **NONE** | ⚠️ Any user can look up any user by email |
| 4 | PUT | `/api/users/me` | JWT ✅ | None | ✅ Self (via JWT email) | OK |
| 5 | DELETE | `/api/users/me` | JWT ✅ | None | ✅ Self (via JWT email) | OK |
| 6 | POST | `/api/users/{userId}/follow` | JWT ✅ | None | ❌ **NONE** | 🔴 **CRITICAL** |
| 7 | DELETE | `/api/users/{userId}/follow` | JWT ✅ | None | ❌ **NONE** | 🔴 **CRITICAL** |
| 8 | GET | `/api/users/{userId}/followers` | JWT ✅ | None | ❌ None | Low risk (read-only) |
| 9 | GET | `/api/users/{userId}/following` | JWT ✅ | None | ❌ None | Low risk (read-only) |

**File:** `user-profile-service/src/main/java/com/lensup/user_profile_service/controller/UserProfileController.java`

---

### 2.3 Booking Service (`/api/bookings/**`) — ALL REQUIRE JWT

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | POST | `/api/bookings` | JWT ✅ | `@PreAuthorize("hasRole('CLIENT')")` ✅ | ✅ Auto (userId from JWT) | OK |
| 2 | GET | `/api/bookings/my` | JWT ✅ | None | ✅ Self (userId from JWT) | OK |
| 3 | GET | `/api/bookings/my/upcoming` | JWT ✅ | None | ✅ Self (userId from JWT) | OK |
| 4 | GET | `/api/bookings/photographer/{photographerId}` | JWT ✅ | None | ❌ **NONE** | 🔴 **CRITICAL** |
| 5 | PUT | `/api/bookings/{bookingId}/cancel` | JWT ✅ | None | ✅ Service checks `booking.getUserId().equals(userId)` | OK |
| 6 | PUT | `/api/bookings/{bookingId}/confirm` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ❌ **NONE** | 🔴 **CRITICAL** |
| 7 | PUT | `/api/bookings/{bookingId}/reject` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ❌ **NONE** | 🔴 **CRITICAL** |
| 8 | PUT | `/api/bookings/{bookingId}/complete` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ❌ **NONE** | 🔴 **CRITICAL** |

**File:** `booking-service/src/main/java/com/lensup/booking_service/controller/BookingServiceController.java`

---

### 2.4 Feed Service (`/api/v1/feed/**`)

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | GET | `/api/v1/feed` | **Public** | None | N/A | OK (public feed) |
| 2 | POST | `/api/v1/feed` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ⚠️ Service checks `User.role` but not JWT userId match | ⚠️ MEDIUM |
| 3 | GET | `/api/v1/feed/users/{userId}` | **Public** | None | N/A | OK |
| 4 | POST | `/api/v1/feed/{postId}/like` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |
| 5 | DELETE | `/api/v1/feed/{postId}/like` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |
| 6 | POST | `/api/v1/feed/{postId}/comments` | JWT ✅ | None | ❌ **NONE** — `userId` inside request body | 🔴 **CRITICAL** |
| 7 | GET | `/api/v1/feed/{postId}/comments` | **Public** | None | N/A | OK |
| 8 | POST | `/api/v1/feed/{postId}/share` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🟡 LOW |
| 9 | GET | `/api/v1/feed/{postId}/metrics` | **Public** | None | N/A | OK |

**File:** `feed-service/src/main/java/com/lensup/feed_service/controller/FeedController.java`

---

### 2.5 Reel Service (`/api/v1/reels/**`)

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | GET | `/api/v1/reels` | **Public** | None | N/A | OK |
| 2 | POST | `/api/v1/reels` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ⚠️ Service checks `User.role` but not JWT userId match | ⚠️ MEDIUM |
| 3 | GET | `/api/v1/reels/photographer/{photographerId}` | **Public** | None | N/A | OK |
| 4 | POST | `/api/v1/reels/{reelId}/like` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |
| 5 | DELETE | `/api/v1/reels/{reelId}/like` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |
| 6 | POST | `/api/v1/reels/{reelId}/comments` | JWT ✅ | None | ❌ **NONE** — `userId` inside body | 🔴 **CRITICAL** |
| 7 | GET | `/api/v1/reels/{reelId}/comments` | **Public** | None | N/A | OK |
| 8 | POST | `/api/v1/reels/{reelId}/save` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |
| 9 | DELETE | `/api/v1/reels/{reelId}/save` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |
| 10 | POST | `/api/v1/reels/{reelId}/share` | JWT ✅ | None | N/A (no user context) | OK |
| 11 | POST | `/api/v1/reels/{reelId}/view` | JWT ✅ | None | N/A (anonymous view counter) | OK |

**File:** `reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java`  
**Note:** This file has Git merge conflicts (HEAD vs origin/main). The HEAD version includes `@PreAuthorize` on `createReel`.

---

### 2.6 Reel Service — Photographer Controller (`/api/v1/photographers/**`)

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | POST | `/api/v1/photographers/{photographerId}/follow` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |
| 2 | DELETE | `/api/v1/photographers/{photographerId}/follow` | JWT ✅ | None | ❌ **NONE** — `userId` from request param | 🔴 **CRITICAL** |

**File:** `reel-service/src/main/java/com/lensup/reel_service/controller/PhotographerController.java`

---

### 2.7 Photographer Service (`/api/photographers/**`)

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | GET | `/api/photographers` | **Public** | None | N/A | OK |
| 2 | GET | `/api/photographers/{id}` | **Public** | None | N/A | OK |
| 3 | GET | `/api/photographers/stats` | **Public** | None | N/A | OK |

**File:** `photographer-service/src/main/java/com/lensup/photographer_service/controller/PhotographerController.java`

---

### 2.8 Photographer Service — Availability Controller (`/api/photographers/{photographerId}/availability/**`)

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | GET | `/api/photographers/{id}/availability` | **Public** | None | N/A | OK |
| 2 | GET | `/api/photographers/{id}/availability/{date}` | **Public** | None | N/A | OK |
| 3 | POST | `/api/photographers/{id}/availability` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ❌ **NONE** — `photographerId` from URL | 🔴 **CRITICAL** |
| 4 | PUT | `/api/photographers/{id}/availability/slots/{slotId}/block` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ✅ Service checks slot belongs to photographer | OK |
| 5 | PUT | `/api/photographers/{id}/availability/slots/{slotId}/unblock` | JWT ✅ | `@PreAuthorize("hasRole('PHOTOGRAPHER')")` ✅ | ✅ Service checks slot belongs to photographer | OK |
| 6 | POST | `/api/photographers/{id}/availability/slots/{slotId}/book` | JWT ✅ | None | ⚠️ Service checks slot belongs to photographer, but no user role check | ⚠️ MEDIUM |

**File:** `photographer-service/src/main/java/com/lensup/photographer_service/controller/AvailabilityController.java`

---

### 2.9 Review Service (`/api/reviews/**`)

| # | Method | Path | Auth | Role Check | Ownership Check | Status |
|---|--------|------|------|------------|-----------------|--------|
| 1 | POST | `/api/reviews` | JWT ✅ | `@PreAuthorize("hasRole('CLIENT')")` ✅ | ✅ Auto (clientId from JWT) | OK |
| 2 | GET | `/api/reviews/photographer/{id}` | **Public** | None | N/A | OK |
| 3 | GET | `/api/reviews/photographer/{id}/stats` | **Public** | None | N/A | OK |
| 4 | GET | `/api/reviews/my-reviews` | JWT ✅ | None | ✅ Self (clientId from JWT) | OK |
| 5 | GET | `/api/reviews/{reviewId}` | **Public** | None | N/A | OK |
| 6 | PUT | `/api/reviews/{reviewId}` | JWT ✅ | `@PreAuthorize("hasRole('CLIENT')")` ✅ | ✅ Service checks `review.clientId == userId` | OK |
| 7 | DELETE | `/api/reviews/{reviewId}` | JWT ✅ | `@PreAuthorize("hasRole('CLIENT')")` ✅ | ✅ Service checks `review.clientId == userId` | OK |

**File:** `review-service/src/main/java/com/lensup/review_service/controller/ReviewController.java`

---

## 3. Identified Vulnerabilities

### 🔴 CRITICAL — Missing Ownership Checks (User A can act as User B)

These endpoints accept a `userId` as a **request parameter or path variable** instead of extracting it from the JWT. An attacker can supply ANY userId to impersonate another user.

| # | Vuln ID | Service | Endpoint | Issue | File | Line |
|---|---------|---------|----------|-------|------|------|
| 1 | **OWN-001** | feed-service | `POST /api/v1/feed/{postId}/like?userId=X` | Attacker can like posts as any user | [FeedController.java](LensUp-Backend/feed-service/src/main/java/com/lensup/feed_service/controller/FeedController.java#L57) | L57-63 |
| 2 | **OWN-002** | feed-service | `DELETE /api/v1/feed/{postId}/like?userId=X` | Attacker can remove any user's like | [FeedController.java](LensUp-Backend/feed-service/src/main/java/com/lensup/feed_service/controller/FeedController.java#L69) | L69-77 |
| 3 | **OWN-003** | feed-service | `POST /api/v1/feed/{postId}/comments` | Comment body contains userId — attacker can comment as another user | [FeedController.java](LensUp-Backend/feed-service/src/main/java/com/lensup/feed_service/controller/FeedController.java#L82) | L82-91 |
| 4 | **OWN-004** | feed-service | `POST /api/v1/feed/{postId}/share?userId=X` | Share count manipulation as any user | [FeedController.java](LensUp-Backend/feed-service/src/main/java/com/lensup/feed_service/controller/FeedController.java#L105) | L105-113 |
| 5 | **OWN-005** | feed-service | `POST /api/v1/feed` | `CreatePostRequest.userId` from body, not JWT — photographer A can post as photographer B | [FeedController.java](LensUp-Backend/feed-service/src/main/java/com/lensup/feed_service/controller/FeedController.java#L32) | L32-43 |
| 6 | **OWN-006** | reel-service | `POST /api/v1/reels/{reelId}/like?userId=X` | Like as any user | [ReelController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java#L63) | ~L63 |
| 7 | **OWN-007** | reel-service | `DELETE /api/v1/reels/{reelId}/like?userId=X` | Remove any user's like | [ReelController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java#L76) | ~L76 |
| 8 | **OWN-008** | reel-service | `POST /api/v1/reels/{reelId}/comments` | Comment body contains userId — impersonation | [ReelController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java#L89) | ~L89 |
| 9 | **OWN-009** | reel-service | `POST /api/v1/reels/{reelId}/save?userId=X` | Save as any user | [ReelController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java#L98) | ~L98 |
| 10 | **OWN-010** | reel-service | `DELETE /api/v1/reels/{reelId}/save?userId=X` | Unsave for any user | [ReelController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java#L110) | ~L110 |
| 11 | **OWN-011** | reel-service | `POST /api/v1/reels` | `CreateReelRequest.photographerId` from body — impersonation | [ReelController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java#L47) | ~L47 |
| 12 | **OWN-012** | reel-service | `POST /api/v1/photographers/{id}/follow?userId=X` | Follow as any user | [PhotographerController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/PhotographerController.java#L17) | L17-21 |
| 13 | **OWN-013** | reel-service | `DELETE /api/v1/photographers/{id}/follow?userId=X` | Unfollow as any user | [PhotographerController.java](LensUp-Backend/reel-service/src/main/java/com/lensup/reel_service/controller/PhotographerController.java#L23) | L23-28 |
| 14 | **OWN-014** | user-profile-service | `POST /api/users/{userId}/follow?followerId=X` | Follow as any user — `followerId` from param | [UserProfileController.java](LensUp-Backend/user-profile-service/src/main/java/com/lensup/user_profile_service/controller/UserProfileController.java#L84) | L84-96 |
| 15 | **OWN-015** | user-profile-service | `DELETE /api/users/{userId}/follow?followerId=X` | Unfollow as any user | [UserProfileController.java](LensUp-Backend/user-profile-service/src/main/java/com/lensup/user_profile_service/controller/UserProfileController.java#L101) | L101-110 |

### 🔴 CRITICAL — Missing Ownership Checks (Cross-User Access)

| # | Vuln ID | Service | Endpoint | Issue | File | Line |
|---|---------|---------|----------|-------|------|------|
| 16 | **OWN-016** | booking-service | `PUT /api/bookings/{id}/confirm` | ANY photographer can confirm ANY booking (not just their own) | [BookingServiceController.java](LensUp-Backend/booking-service/src/main/java/com/lensup/booking_service/controller/BookingServiceController.java#L108) | L108-116 |
| 17 | **OWN-017** | booking-service | `PUT /api/bookings/{id}/reject` | ANY photographer can reject ANY booking | [BookingServiceController.java](LensUp-Backend/booking-service/src/main/java/com/lensup/booking_service/controller/BookingServiceController.java#L122) | L122-132 |
| 18 | **OWN-018** | booking-service | `PUT /api/bookings/{id}/complete` | ANY photographer can complete ANY booking | [BookingServiceController.java](LensUp-Backend/booking-service/src/main/java/com/lensup/booking_service/controller/BookingServiceController.java#L138) | L138-146 |
| 19 | **OWN-019** | booking-service | `GET /api/bookings/photographer/{id}` | ANY authenticated user can view ANY photographer's bookings (includes client PII) | [BookingServiceController.java](LensUp-Backend/booking-service/src/main/java/com/lensup/booking_service/controller/BookingServiceController.java#L76) | L76-88 |
| 20 | **OWN-020** | photographer-service | `POST /api/photographers/{id}/availability` | Any PHOTOGRAPHER can set availability for another photographer | [AvailabilityController.java](LensUp-Backend/photographer-service/src/main/java/com/lensup/photographer_service/controller/AvailabilityController.java#L63) | L63-76 |

### 🟡 MEDIUM — Insufficient Validation

| # | Vuln ID | Service | Endpoint | Issue | File | Line |
|---|---------|---------|----------|-------|------|------|
| 21 | **VAL-001** | user-profile-service | `GET /api/users/email/{email}` | Any authenticated user can look up any user by email | [UserProfileController.java](LensUp-Backend/user-profile-service/src/main/java/com/lensup/user_profile_service/controller/UserProfileController.java#L51) | L51-54 |
| 22 | **VAL-002** | photographer-service | `POST /api/photographers/{id}/availability/slots/{slotId}/book` | No role check — should probably be restricted to booking-service internal call or CLIENT role | [AvailabilityController.java](LensUp-Backend/photographer-service/src/main/java/com/lensup/photographer_service/controller/AvailabilityController.java#L109) | L109-120 |

### 🟣 INFO — No Delete/Update for Posts and Reels

| # | Vuln ID | Service | Issue |
|---|---------|---------|-------|
| 23 | **MISS-001** | feed-service | No `DELETE /api/v1/feed/{postId}` or `PUT /api/v1/feed/{postId}` endpoint exists — photographers cannot edit or delete their own posts |
| 24 | **MISS-002** | reel-service | No delete/edit reel endpoint exists — photographers cannot manage their own reels |

---

## 4. Security Questions Answered

### Can User A delete User B's post?
**N/A** — There is no delete post endpoint. However, User A **CAN** unlike User B's liked posts (OWN-002), remove User B's saved reels (OWN-010), and remove User B's follows (OWN-013, OWN-015).

### Can User A update User B's profile?
**No** ✅ — Profile update (`PUT /api/users/me`) uses JWT email to identify the user. There is no `PUT /api/users/{userId}` endpoint.

### Can a CLIENT access photographer-only endpoints?
**Partially protected:**
- ✅ Creating bookings requires `CLIENT` role (`@PreAuthorize`)
- ✅ Creating posts/reels requires `PHOTOGRAPHER` role (`@PreAuthorize`)
- ✅ Confirm/reject/complete bookings require `PHOTOGRAPHER` role
- ✅ Availability management requires `PHOTOGRAPHER` role
- ❌ But the `userId` impersonation vulns bypass this — a CLIENT could create a fake request with a photographer's userId to the feed/reel create endpoints (the `@PreAuthorize` blocks this at the controller, but if bypassed the service layer also checks `User.role`, providing defense-in-depth)

### Can a PHOTOGRAPHER access client-only endpoints?
**Partially protected:**
- ✅ Creating reviews requires `CLIENT` role
- ❌ Booking creation requires `CLIENT` role, but a PHOTOGRAPHER could still view any photographer's bookings (OWN-019)

### Can an unauthenticated user access protected resources?
**Protected for write operations** ✅ — All POST/PUT/DELETE operations require JWT authentication via the service-specific SecurityFilterChain.  
**Mixed for read operations:**
- Feed, reels, photographer profiles, reviews are intentionally public for GETs ✅
- Booking endpoints all require auth ✅
- User profile endpoints all require auth ✅

### Are there endpoints that SHOULD check ownership but don't?
**Yes — 20 vulnerabilities identified above.** The root cause pattern is: **endpoints accept `userId` as a request parameter or request body field instead of extracting it from the JWT token via `SecurityUtil.getCurrentUserIdAsLong()`**.

---

## 5. Root Cause Analysis

### Pattern 1: User ID from Request, Not JWT (15 endpoints)
The most pervasive vulnerability. Endpoints like `POST /api/v1/feed/{postId}/like?userId=X` trust the client to honestly provide their userId. The backend should be using:
```java
Long userId = SecurityUtil.getCurrentUserIdAsLong();
```
instead of accepting `@RequestParam Long userId`.

**Affected services:** feed-service, reel-service, user-profile-service (follow/unfollow)

### Pattern 2: No Photographer Ownership on Booking Actions (3 endpoints)
`confirmBooking()`, `rejectBooking()`, `completeBooking()` in the BookingService do NOT verify that the logged-in photographer is the one the booking is for. Any photographer can confirm/reject/complete any booking.

### Pattern 3: No Photographer Self-Validation on Availability (1 endpoint)
`POST /api/photographers/{photographerId}/availability` accepts the photographerId from the URL path. Any photographer can set availability for another photographer.

### Pattern 4: Git Merge Conflicts in Reel Service
`ReelController.java` has unresolved merge conflicts (`<<<<<<< HEAD` markers), which means the deployed behavior depends on which branch was built. The HEAD version includes `@PreAuthorize` on `createReel`, but the `origin/main` version does not.

---

## 6. Frontend Guard Recommendations

Since the backend cannot be modified, the frontend must implement these guards to prevent users from accidentally or maliciously exploiting these vulnerabilities:

### 6.1 Always Use JWT userId — Never Trust User Input
For every API call that requires a userId, the frontend should:
```typescript
// ✅ CORRECT: Get userId from auth context/token
const userId = authContext.user.id;
await api.post(`/feed/${postId}/like`, null, { params: { userId } });

// ❌ WRONG: Use any arbitrary userId
```

**Action items for frontend:**
- [ ] Audit all API calls in `src/services/` to ensure they always pass `authContext.user.id` for userId parameters
- [ ] Never expose userId inputs in the UI (no hidden fields, no URL parameters from user input)

### 6.2 Role-Based UI Guards
Hide/disable UI elements based on user role:

```typescript
// Hide "Create Post" button for non-photographers
{user.role === 'PHOTOGRAPHER' && <CreatePostButton />}

// Hide "Book Now" for non-clients
{user.role === 'CLIENT' && <BookButton />}

// Hide "Confirm Booking" for non-photographer or wrong photographer
{user.role === 'PHOTOGRAPHER' && booking.photographerId === user.photographerProfileId && <ConfirmButton />}
```

**Action items:**
- [ ] Only show booking confirm/reject/complete buttons when `booking.photographerId` matches the logged-in photographer's profile ID
- [ ] Only show availability management for the logged-in photographer's own profile
- [ ] Only show review edit/delete for the review author

### 6.3 Prevent Cross-Photographer Booking Actions
The booking confirm/reject/complete endpoints have no backend ownership check. The frontend MUST:

```typescript
// Before showing confirm/reject buttons, verify this is the photographer's booking
const isMyBooking = booking.photographerId === currentUser.photographerProfileId;
if (!isMyBooking) {
  // Don't render action buttons
}
```

### 6.4 Prevent Cross-Photographer Availability Management
```typescript
// Only allow managing availability for own profile
const isOwnProfile = photographerId === currentUser.photographerProfileId;
if (!isOwnProfile) {
  // Disable/hide availability management UI
}
```

### 6.5 Follow/Unfollow — Always Use Own User ID
```typescript
// Always pass the authenticated user's ID as followerId
await api.post(`/users/${targetUserId}/follow`, null, {
  params: { followerId: authContext.user.id }
});
```

### 6.6 Fix ReelController Merge Conflict
**Immediate action:** Resolve the merge conflicts in `reel-service/src/main/java/com/lensup/reel_service/controller/ReelController.java`. The HEAD version (with `@PreAuthorize` and error handling) should be kept.

---

## 7. Summary Scorecard

| Service | Total Endpoints | With Auth | With Role Check | With Ownership Check | Vulnerabilities |
|---------|----------------|-----------|-----------------|---------------------|-----------------|
| auth-service | 9 | 5 (manual) | 0 | 5 (self via token) | 0 |
| user-profile-service | 9 | 9 | 0 | 3 | **3** (OWN-014, OWN-015, VAL-001) |
| booking-service | 8 | 8 | 4 | 1 | **4** (OWN-016–019) |
| feed-service | 9 | 5 | 1 | 0 | **5** (OWN-001–005) |
| reel-service (reels) | 11 | 8 | 1 | 0 | **6** (OWN-006–011) |
| reel-service (photographers) | 2 | 2 | 0 | 0 | **2** (OWN-012–013) |
| photographer-service | 3 | 0 | 0 | N/A | 0 |
| photographer-service (availability) | 6 | 4 | 3 | 2 | **2** (OWN-020, VAL-002) |
| review-service | 7 | 4 | 3 | 3 | 0 |
| **TOTALS** | **64** | **45** | **12** | **14** | **22** |

### Risk Rating
- **🔴 CRITICAL:** 20 endpoint vulnerabilities (ownership bypass / user impersonation)
- **🟡 MEDIUM:** 2 validation gaps
- **🟣 INFO:** 2 missing CRUD operations
- **Overall Risk: HIGH** — The backend widely trusts client-supplied userId parameters. Frontend must act as the primary guard until backend is patched.
