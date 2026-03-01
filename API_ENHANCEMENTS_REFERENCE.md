# LensUp Platform Enhancement - API Reference

## Overview
This document outlines all the enhanced and new API endpoints implemented for the LensUp photography platform.

---

## Feed Service (Port 8084)
Base Path: `/api/v1/feed`

### Posts Management

#### Get Feed
```http
GET /api/v1/feed
```
Returns all posts in the feed.

**Response**: `FeedResponse[]`

#### Create Post (Photographer Only)
```http
POST /api/v1/feed
Content-Type: application/json
```

**Request Body**:
```json
{
  "userId": 1,
  "imageUrl": "https://example.com/image.jpg",
  "caption": "Beautiful sunset",
  "price": 299.99
}
```

**Authorization**: Only users with role `PHOTOGRAPHER` can create posts.
**Response**: `FeedResponse` (201 Created)
**Errors**: 
- 403 Forbidden (if not a photographer)
- 400 Bad Request

#### Get User Posts
```http
GET /api/v1/feed/users/{userId}
```
Get all posts created by a specific user.

**Response**: `FeedResponse[]`

### Engagement APIs

#### Like Post
```http
POST /api/v1/feed/{postId}/like?userId={userId}
```
Like a post.

**Response**: 200 OK
**Errors**: 
- 409 Conflict (already liked)
- 404 Not Found

#### Unlike Post
```http
DELETE /api/v1/feed/{postId}/like?userId={userId}
```
Remove like from a post.

**Response**: 200 OK
**Errors**: 404 Not Found

#### Add Comment
```http
POST /api/v1/feed/{postId}/comments
Content-Type: application/json
```

**Request Body**:
```json
{
  "userId": 1,
  "text": "Great photo!"
}
```

**Response**: `CommentResponse` (201 Created)

#### Get Comments
```http
GET /api/v1/feed/{postId}/comments
```
Get all comments for a post (ordered by most recent first).

**Response**: `CommentResponse[]`

#### Share Post
```http
POST /api/v1/feed/{postId}/share?userId={userId}
```
Share a post (increments share count).

**Response**: 200 OK

#### Get Engagement Metrics
```http
GET /api/v1/feed/{postId}/metrics
```
Get engagement statistics for a post.

**Response**:
```json
{
  "likes": 42,
  "comments": 15,
  "shares": 8
}
```

---

## Reel Service (Port 8085)
Base Path: `/api/v1/reels`

### Reels Management

#### Get Reels Feed
```http
GET /api/v1/reels
```
Returns all reels (ordered by most recent first).

**Response**: `ReelResponse[]`

#### Create Reel (Photographer Only)
```http
POST /api/v1/reels
Content-Type: application/json
```

**Request Body**:
```json
{
  "photographerId": "uuid-here",
  "mediaUrl": "https://example.com/reel.mp4",
  "caption": "Behind the scenes",
  "audioName": "Summer Vibes",
  "photographerName": "John Doe",
  "photographerProfilePic": "https://example.com/profile.jpg"
}
```

**Authorization**: Only users with role `PHOTOGRAPHER` can create reels.
**Response**: `ReelResponse` (201 Created)
**Errors**: 
- 403 Forbidden (if not a photographer)
- 400 Bad Request

#### Get Photographer Reels
```http
GET /api/v1/reels/photographer/{photographerId}
```
Get all reels by a specific photographer.

**Response**: `ReelResponse[]`

### Engagement APIs

#### Like Reel
```http
POST /api/v1/reels/{reelId}/like?userId={userId}
```

**Response**: 200 OK
**Errors**: 409 Conflict (already liked)

#### Unlike Reel
```http
DELETE /api/v1/reels/{reelId}/like?userId={userId}
```

**Response**: 200 OK

#### Add Comment to Reel
```http
POST /api/v1/reels/{reelId}/comments
Content-Type: application/json
```

**Request Body**:
```json
{
  "userId": "uuid-here",
  "username": "john_doe",
  "comment": "Amazing work!"
}
```

**Response**: `Comment` (200 OK)

#### Get Reel Comments
```http
GET /api/v1/reels/{reelId}/comments
```

**Response**: `Comment[]`

#### Save/Unsave Reel
```http
POST /api/v1/reels/{reelId}/save?userId={userId}
DELETE /api/v1/reels/{reelId}/save?userId={userId}
```

#### Share Reel
```http
POST /api/v1/reels/{reelId}/share
```

#### Track View
```http
POST /api/v1/reels/{reelId}/view
```
Increments view count for analytics.

---

## User Profile Service (Port 8082)
Base Path: `/api/users`

### Profile Management

#### Get My Profile
```http
GET /api/users/me
Authorization: Bearer {jwt-token}
```

**Response**: `UserProfileResponse` (includes follower/following counts)

#### Get User Profile
```http
GET /api/users/{userId}?requestingUserId={requestingUserId}
```

**Query Params**:
- `requestingUserId` (optional): Used to determine if requesting user follows this profile

**Response**:
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "avatarUrl": "https://...",
  "bio": "Professional photographer",
  "role": "PHOTOGRAPHER",
  "portfolioLinks": ["https://portfolio1.com", "https://portfolio2.com"],
  "followersCount": 1234,
  "followingCount": 567,
  "isFollowing": true
}
```

#### Update Profile
```http
PUT /api/users/me
Authorization: Bearer {jwt-token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "avatarUrl": "https://...",
  "bio": "Updated bio",
  "portfolioLinks": ["https://portfolio.com"]
}
```

### Follow System

#### Follow User
```http
POST /api/users/{userId}/follow?followerId={followerId}
```

**Response**: 200 OK
**Errors**: 
- 409 Conflict (already following)
- 400 Bad Request (cannot follow yourself)

#### Unfollow User
```http
DELETE /api/users/{userId}/follow?followerId={followerId}
```

**Response**: 200 OK

#### Get Followers
```http
GET /api/users/{userId}/followers
```
Returns list of users following this profile.

**Response**: `UserProfileResponse[]`

#### Get Following
```http
GET /api/users/{userId}/following
```
Returns list of users this profile is following.

**Response**: `UserProfileResponse[]`

---

## Booking Service (Port 8083)
Base Path: `/api/bookings`

### Booking Management

#### Create Booking
```http
POST /api/bookings
Content-Type: application/json
```

**Request Body**:
```json
{
  "photographerId": "uuid",
  "serviceType": "Wedding Photography",
  "eventDate": "2024-06-15",
  "startTime": "14:00:00",
  "endTime": "18:00:00",
  "location": "Central Park, NYC",
  "price": 1500.00,
  "message": "Looking forward to capturing our special day!"
}
```

**Response**: `BookingResponse` (201 Created)

#### Get My Bookings (Client View)
```http
GET /api/bookings/my?status={status}
```

**Query Params**:
- `status` (optional): Filter by status (PENDING, CONFIRMED, CANCELLED, COMPLETED)

#### Get Photographer Bookings
```http
GET /api/bookings/photographer/{photographerId}?status={status}
```
View all booking requests received by photographer.

#### Confirm Booking (Photographer Accepts)
```http
PUT /api/bookings/{bookingId}/confirm
```
Photographer accepts the booking request.

#### Reject Booking (Photographer Declines)
```http
PUT /api/bookings/{bookingId}/reject
Content-Type: text/plain
```

**Request Body**: Optional notes explaining rejection

#### Cancel Booking (Client)
```http
PUT /api/bookings/{bookingId}/cancel
```

#### Complete Booking
```http
PUT /api/bookings/{bookingId}/complete
```

---

## Photographer Service (Port 8087)
Base Path: `/api/v1/photographers`

### Follow Photographers

#### Follow Photographer
```http
POST /api/v1/photographers/{photographerId}/follow?userId={userId}
```

**Response**: 200 OK

#### Unfollow Photographer
```http
DELETE /api/v1/photographers/{photographerId}/follow?userId={userId}
```

**Response**: 200 OK

---

## Role-Based Access Control

### Content Creation Restrictions
- **Posts**: Only `PHOTOGRAPHER` role can create posts
- **Reels**: Only `PHOTOGRAPHER` role can create reels
- **Viewing**: All authenticated users (CLIENT and PHOTOGRAPHER) can view content
- **Engagement**: All authenticated users can like, comment, and share

### Validation
- Backend validates user role before allowing content creation
- Returns 403 Forbidden if non-photographer attempts to create content
- Frontend should hide create buttons for CLIENT role users

---

## Data Models

### FeedResponse
```typescript
{
  postId: number
  user: UserDto
  imageUrl: string
   caption: string
  price?: number
  likes: number
  comments: number
  createdAt: string
}
```

### CommentResponse
```typescript
{
  id: number
  text: string
  user: UserDto
  createdAt: string
}
```

### UserDto
```typescript
{
  id: number
  name: string
  profileImage?: string
}
```

### ReelResponse
```typescript
{
  id: string (UUID)
  mediaUrl: string
  caption: string
  audioName: string
  photographerId: string (UUID)
  photographerName: string
  photographerProfilePic: string
  likeCount: number
  commentCount: number
  shareCount: number
  saveCount: number
  viewCount: number
}
```

### BookingResponse
```typescript
{
  id: string (UUID)
  serviceType: string
  eventDate: string
  startTime: string
  endTime: string
  location: string
  price: number
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
  message?: string
  photographerNotes?: string
}
```

---

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized (invalid/missing JWT) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate action) |
| 500 | Internal Server Error |

---

## Authentication
All endpoints require JWT authentication via `Authorization: Bearer {token}` header, except public feed/reel viewing endpoints.

The JWT token contains:
- `userId` (Long): User's unique ID
- `email`: User's email address
- `role`: User role (CLIENT or PHOTOGRAPHER)

Token is obtained via Auth Service login endpoint and is valid for 7 days.
