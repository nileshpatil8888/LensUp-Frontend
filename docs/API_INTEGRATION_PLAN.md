# LensUp API Integration Plan & Documentation

## Executive Summary

This document provides a comprehensive API integration plan for connecting the LensUp-Frontend with LensUp-Backend microservices. After thorough review, we've identified existing APIs, gaps, and new requirements including notifications, redirections, real-time messaging, and user profile management.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Service Inventory](#service-inventory)
3. [Complete API Catalog](#complete-api-catalog)
4. [Missing APIs & Recommendations](#missing-apis--recommendations)
5. [Frontend Integration Guide](#frontend-integration-guide)
6. [Authentication & Authorization](#authentication--authorization)
7. [Error Handling Strategy](#error-handling-strategy)
8. [Deployment & Configuration](#deployment--configuration)

---

## Architecture Overview

### Microservices Stack

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│                    Port: 5173 (Dev)                      │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                     API Gateway                          │
│                    Port: 8089                            │
└─────────────────────────────────────────────────────────┘
                            ↓
        ┌───────────────────┴───────────────────┐
        ↓                   ↓                   ↓
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ Auth Service │   │   Booking    │   │ Photographer │
│  Port: 8081  │   │    Service   │   │   Service    │
└──────────────┘   │  Port: 8083  │   │  Port: 8087  │
                   └──────────────┘   └──────────────┘
        ↓                   ↓                   ↓
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ Feed Service │   │ Reel Service │   │User-Profile  │
│  Port: 8084  │   │  Port: 8085  │   │   Service    │
└──────────────┘   └──────────────┘   │  Port: 8082  │
                                       └──────────────┘
        ↓                   ↓                   ↓
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│   Payment    │   │   Review     │   │Notification  │
│   Service    │   │   Service    │   │  Service     │
│  Port: 8090  │   │  Port: 8086  │   │  Port: 8091  │
└──────────────┘   └──────────────┘   └──────────────┘
```

### Service Discovery
- **Eureka Server**: Port 8761
- **Config Server**: Port 8888
- **API Gateway**: Port 8089 (Entry point for all frontend requests)

---

## Service Inventory

| Service | Port | Status | Controllers | Description |
|---------|------|--------|-------------|-------------|
| **Auth Service** | 8081 | ✅ Implemented | `LoginController` | Authentication, JWT, Sign Up/In |
| **User Profile Service** | 8082 | ⚠️ Partial | Missing | User profile management |
| **Booking Service** | 8083 | ✅ Implemented | `BookingServiceController` | Booking management |
| **Feed Service** | 8084 | ✅ Implemented | `FeedController` | Social feed posts |
| **Reel Service** | 8085 | ✅ Implemented | `ReelController`, `PhotographerController` | Short video content |
| **Review Service** | 8086 | ❌ Not Implemented | Missing | Ratings & reviews |
| **Photographer Service** | 8087 | ✅ Implemented | `PhotographerController` | Photographer search & profiles |
| **API Gateway** | 8089 | ✅ Configured | N/A | Gateway routing |
| **Payment Service** | 8090 | ❌ Not Implemented | Missing | Payment processing |
| **Notification Service** | 8091 | ❌ Not Implemented | Missing | Real-time notifications |

---

## Complete API Catalog

### 1. Authentication Service (Port 8081)

#### Base URL: `/api/v1/auth`

##### 1.1 Sign Up
```http
POST /api/v1/auth/signup
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "CLIENT" // or "PHOTOGRAPHER"
}

Response: 201 Created
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "message": "Registration successful"
}
```

##### 1.2 Sign In
```http
POST /api/v1/auth/signin
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response: 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "message": "Login successful"
}

Error Responses:
- 401 Unauthorized: Invalid credentials
- 404 Not Found: User doesn't exist
```

##### 1.3 Validate Token
```http
GET /api/v1/auth/validate
Authorization: Bearer <token>

Response: 200 OK
{
  "valid": true,
  "email": "user@example.com",
  "message": "Token is valid"
}

Error: 401 Unauthorized
{
  "valid": false,
  "message": "Token expired or invalid"
}
```

##### 1.4 Change Password
```http
PUT /api/v1/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass456!"
}

Response: 200 OK
{
  "message": "Password changed successfully"
}
```

##### 1.5 Forgot Password (TODO - Not Implemented)
```http
POST /api/v1/auth/forgot-password
Content-Type: application/json

Request Body:
{
  "email": "user@example.com"
}

Response: 200 OK
{
  "message": "Password reset link sent to email"
}
```

##### 1.6 Reset Password (TODO - Not Implemented)
```http
POST /api/v1/auth/reset-password
Content-Type: application/json

Request Body:
{
  "token": "reset-token-from-email",
  "newPassword": "NewPass456!"
}

Response: 200 OK
{
  "message": "Password reset successful"
}
```

##### 1.7 Logout (TODO - Not Implemented)
```http
POST /api/v1/auth/logout
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Logged out successfully"
}
```

---

### 2. User Profile Service (Port 8082)

#### Base URL: `/api/v1/users`

⚠️ **STATUS: Needs Implementation**

##### 2.1 Get Current User Profile
```http
GET /api/v1/users/me
Authorization: Bearer <token>

Response: 200 OK
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "CLIENT",
  "phoneNumber": "+91 9876543210",
  "location": "Mumbai, Maharashtra",
  "profileImageUrl": "https://...",
  "bio": "Photography enthusiast",
  "createdAt": "2026-01-15T10:30:00",
  "updatedAt": "2026-02-15T14:20:00"
}
```

##### 2.2 Update User Profile
```http
PUT /api/v1/users/me
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+91 9876543210",
  "location": "Mumbai, Maharashtra",
  "bio": "Photography enthusiast"
}

Response: 200 OK
{
  "message": "Profile updated successfully",
  "user": { /* updated user object */ }
}
```

##### 2.3 Upload Profile Picture
```http
POST /api/v1/users/me/avatar
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- file: [image file]

Response: 200 OK
{
  "profileImageUrl": "https://cdn.lensup.com/profiles/uuid.jpg",
  "message": "Profile picture updated"
}
```

##### 2.4 Get User by ID
```http
GET /api/v1/users/{userId}
Authorization: Bearer <token>

Response: 200 OK
{
  "id": "uuid",
  "firstName": "John",
  "lastName": "Doe",
  "profileImageUrl": "https://...",
  "bio": "Photography enthusiast",
  "role": "CLIENT"
}
```

##### 2.5 Get User Preferences
```http
GET /api/v1/users/me/preferences
Authorization: Bearer <token>

Response: 200 OK
{
  "emailNotifications": true,
  "pushNotifications": true,
  "smsNotifications": false,
  "language": "en",
  "currency": "INR",
  "theme": "light"
}
```

##### 2.6 Update User Preferences
```http
PUT /api/v1/users/me/preferences
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "emailNotifications": true,
  "pushNotifications": false,
  "language": "en"
}

Response: 200 OK
{
  "message": "Preferences updated"
}
```

##### 2.7 Delete Account
```http
DELETE /api/v1/users/me
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Account deleted successfully"
}
```

---

### 3. Photographer Service (Port 8087)

#### Base URL: `/api/photographers`

##### 3.1 Search Photographers
```http
GET /api/photographers?search={query}&category={category}&minPrice={min}&maxPrice={max}&minRating={rating}&page={page}&size={size}
Authorization: Bearer <token> (Optional)

Query Parameters:
- search: string (optional) - Search by name or location
- category: WEDDING|PORTRAIT|FASHION|CORPORATE|FOOD|PRODUCT|PREWEDDING (optional)
- minPrice: decimal (optional)
- maxPrice: decimal (optional)
- minRating: decimal (optional)
- page: integer (default: 0)
- size: integer (default: 20)

Response: 200 OK
{
  "content": [
    {
      "id": "uuid",
      "name": "Arjun Mehta",
      "city": "Mumbai",
      "state": "Maharashtra",
      "profileImageUrl": "https://...",
      "rating": 4.8,
      "totalReviews": 245,
      "startingPrice": 25000.00,
      "maxPrice": 150000.00,
      "categories": ["WEDDING", "PREWEDDING"]
    }
  ],
  "totalElements": 150,
  "totalPages": 8,
  "size": 20,
  "number": 0
}
```

##### 3.2 Get Photographer by ID
```http
GET /api/photographers/{id}
Authorization: Bearer <token> (Optional)

Response: 200 OK
{
  "id": "uuid",
  "name": "Arjun Mehta",
  "city": "Mumbai",
  "state": "Maharashtra",
  "profileImageUrl": "https://...",
  "rating": 4.8,
  "totalReviews": 245,
  "startingPrice": 25000.00,
  "maxPrice": 150000.00,
  "categories": ["WEDDING", "PREWEDDING"],
  "bio": "Professional wedding photographer with 10+ years experience",
  "portfolioImages": ["url1", "url2", "url3"],
  "equipment": ["Canon EOS R5", "Sony A7 IV"],
  "awards": ["Best Wedding Photographer 2025"],
  "yearsOfExperience": 10
}
```

##### 3.3 Get Photographer Stats (Public)
```http
GET /api/photographers/stats

Response: 200 OK
{
  "totalPhotographers": 1284,
  "averageRating": 4.6,
  "totalBookings": 15623,
  "activeThisMonth": 542
}
```

##### 3.4 Get Photographer Portfolio (TODO)
```http
GET /api/photographers/{id}/portfolio
Authorization: Bearer <token> (Optional)

Response: 200 OK
{
  "images": [
    {
      "id": "uuid",
      "url": "https://...",
      "caption": "Wedding at Jaipur Palace",
      "category": "WEDDING",
      "likes": 245,
      "uploadedAt": "2026-01-15T10:30:00"
    }
  ],
  "totalImages": 150
}
```

##### 3.5 Get Photographer Availability (TODO)
```http
GET /api/photographers/{id}/availability?month=2026-03
Authorization: Bearer <token>

Response: 200 OK
{
  "availableDates": ["2026-03-01", "2026-03-03", "2026-03-05"],
  "bookedDates": ["2026-03-02", "2026-03-04"],
  "blockedDates": ["2026-03-15"]
}
```

##### 3.6 Get Photographer Services & Pricing (TODO)
```http
GET /api/photographers/{id}/services
Authorization: Bearer <token> (Optional)

Response: 200 OK
{
  "services": [
    {
      "id": "uuid",
      "name": "Wedding Photography",
      "description": "Full day coverage",
      "priceRange": "50000-150000",
      "currency": "INR",
      "duration": "8-12 hours",
      "deliverables": ["500+ edited photos", "Online gallery", "USB drive"],
      "available": true
    }
  ]
}
```

---

### 4. Booking Service (Port 8083)

#### Base URL: `/api/bookings`

##### 4.1 Create Booking
```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "photographerId": "uuid",
  "serviceType": "WEDDING",
  "eventDate": "2026-03-15",
  "startTime": "10:00:00",
  "endTime": "18:00:00",
  "location": "Jaipur, Rajasthan",
  "venueAddress": "Rambagh Palace, Bhawani Singh Rd",
  "eventType": "WEDDING",
  "guestCount": 500,
  "specialRequirements": "Need drone photography",
  "estimatedBudget": 85000.00
}

Response: 200 OK
{
  "id": "booking-uuid",
  "serviceType": "WEDDING",
  "eventDate": "2026-03-15",
  "startTime": "10:00:00",
  "endTime": "18:00:00",
  "location": "Jaipur, Rajasthan",
  "price": 85000.00,
  "status": "PENDING",
  "createdAt": "2026-02-16T10:30:00"
}
```

##### 4.2 Get My Bookings
```http
GET /api/bookings/my?status={status}
Authorization: Bearer <token>

Query Parameters:
- status: PENDING|CONFIRMED|CANCELLED|COMPLETED (optional)

Response: 200 OK
[
  {
    "id": "uuid",
    "serviceType": "WEDDING",
    "eventDate": "2026-03-15",
    "startTime": "10:00:00",
    "endTime": "18:00:00",
    "location": "Jaipur, Rajasthan",
    "price": 85000.00,
    "status": "CONFIRMED",
    "photographerName": "Arjun Mehta",
    "photographerAvatar": "https://..."
  }
]
```

##### 4.3 Get Upcoming Bookings
```http
GET /api/bookings/my/upcoming
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": "uuid",
    "serviceType": "WEDDING",
    "eventDate": "2026-03-15",
    "startTime": "10:00:00",
    "endTime": "18:00:00",
    "location": "Jaipur, Rajasthan",
    "price": 85000.00,
    "status": "CONFIRMED",
    "daysUntilEvent": 28
  }
]
```

##### 4.4 Cancel Booking
```http
PUT /api/bookings/{bookingId}/cancel
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Booking cancelled successfully",
  "refundAmount": 42500.00,
  "refundStatus": "PROCESSING"
}
```

##### 4.5 Confirm Booking (Photographer)
```http
PUT /api/bookings/{bookingId}/confirm
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Booking confirmed",
  "status": "CONFIRMED"
}
```

##### 4.6 Complete Booking
```http
PUT /api/bookings/{bookingId}/complete
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Booking completed",
  "status": "COMPLETED"
}
```

##### 4.7 Get Booking Details (TODO)
```http
GET /api/bookings/{bookingId}
Authorization: Bearer <token>

Response: 200 OK
{
  "id": "uuid",
  "client": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 9876543210"
  },
  "photographer": {
    "id": "uuid",
    "name": "Arjun Mehta",
    "email": "arjun@example.com",
    "phone": "+91 9123456780"
  },
  "serviceType": "WEDDING",
  "eventDate": "2026-03-15",
  "startTime": "10:00:00",
  "endTime": "18:00:00",
  "location": "Jaipur, Rajasthan",
  "venueAddress": "Rambagh Palace",
  "price": 85000.00,
  "status": "CONFIRMED",
  "paymentStatus": "PAID",
  "specialRequirements": "Drone photography needed",
  "contract": {
    "signed": true,
    "url": "https://..."
  },
  "createdAt": "2026-02-16T10:30:00",
  "confirmedAt": "2026-02-16T14:20:00"
}
```

---

### 5. Feed Service (Port 8084)

#### Base URL: `/api/v1/feed`

##### 5.1 Get Feed
```http
GET /api/v1/feed?page={page}&size={size}
Authorization: Bearer <token>

Query Parameters:
- page: integer (default: 0)
- size: integer (default: 20)

Response: 200 OK
[
  {
    "postId": "uuid",
    "user": {
      "id": "uuid",
      "name": "Arjun Mehta",
      "username": "@arjunmehta",
      "avatar": "https://..."
    },
    "imageUrl": "https://...",
    "caption": "Beautiful sunset wedding at Udaipur #wedding #photography",
    "price": 85000.00,
    "likes": 1234,
    "comments": 45,
    "createdAt": "2026-02-15T18:30:00",
    "isLiked": false,
    "isBookmarked": false
  }
]
```

##### 5.2 Like Post
```http
POST /api/v1/feed/{postId}/like
Authorization: Bearer <token>

Response: 200 OK
{
  "liked": true,
  "totalLikes": 1235
}
```

##### 5.3 Unlike Post (TODO)
```http
DELETE /api/v1/feed/{postId}/like
Authorization: Bearer <token>

Response: 200 OK
{
  "liked": false,
  "totalLikes": 1234
}
```

##### 5.4 Get Post Comments (TODO)
```http
GET /api/v1/feed/{postId}/comments?page={page}&size={size}
Authorization: Bearer <token>

Response: 200 OK
{
  "comments": [
    {
      "id": "uuid",
      "user": {
        "id": "uuid",
        "name": "Priya Sharma",
        "avatar": "https://..."
      },
      "text": "Amazing shots!",
      "likes": 23,
      "createdAt": "2026-02-15T19:30:00",
      "isLiked": false
    }
  ],
  "totalComments": 45
}
```

##### 5.5 Add Comment (TODO)
```http
POST /api/v1/feed/{postId}/comments
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "text": "Amazing work! Would love to book you."
}

Response: 201 Created
{
  "id": "uuid",
  "text": "Amazing work! Would love to book you.",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "avatar": "https://..."
  },
  "createdAt": "2026-02-16T10:30:00"
}
```

##### 5.6 Bookmark Post (TODO)
```http
POST /api/v1/feed/{postId}/bookmark
Authorization: Bearer <token>

Response: 200 OK
{
  "bookmarked": true
}
```

##### 5.7 Get Bookmarked Posts (TODO)
```http
GET /api/v1/feed/bookmarks?page={page}&size={size}
Authorization: Bearer <token>

Response: 200 OK
[
  { /* post objects */ }
]
```

##### 5.8 Get Suggested Users (TODO)
```http
GET /api/v1/feed/suggestions
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": "uuid",
    "name": "Rohan Iyer",
    "username": "@rohaniyer",
    "avatar": "https://...",
    "specialty": "Fashion Photography",
    "mutualFollowers": 12,
    "isFollowing": false
  }
]
```

---

### 6. Reel Service (Port 8085)

#### Base URL: `/api/v1/reels`

##### 6.1 Get Reels Feed
```http
GET /api/v1/reels?page={page}&size={size}
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": "uuid",
    "mediaUrl": "https://cdn.lensup.com/reels/video.mp4",
    "caption": "Pre-wedding vibes ✨ #prewedding",
    "photographerName": "Arjun Mehta",
    "photographerProfilePic": "https://...",
    "audioName": "Romantic Melody",
    "likeCount": 15234,
    "commentCount": 234,
    "shareCount": 56,
    "saveCount": 892,
    "viewCount": 125000,
    "isLiked": false,
    "isSaved": false
  }
]
```

##### 6.2 Like Reel
```http
POST /api/v1/reels/{reelId}/like?userId={userId}
Authorization: Bearer <token>

Response: 200 OK
"Reel liked"
```

##### 6.3 Unlike Reel
```http
DELETE /api/v1/reels/{reelId}/like?userId={userId}
Authorization: Bearer <token>

Response: 200 OK
"Reel unliked"
```

##### 6.4 Add Comment
```http
POST /api/v1/reels/{reelId}/comments
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "userId": "uuid",
  "text": "Amazing cinematography!"
}

Response: 200 OK
{
  "id": "uuid",
  "userId": "uuid",
  "userName": "John Doe",
  "userAvatar": "https://...",
  "text": "Amazing cinematography!",
  "createdAt": "2026-02-16T10:30:00"
}
```

##### 6.5 Get Comments
```http
GET /api/v1/reels/{reelId}/comments
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": "uuid",
    "userId": "uuid",
    "userName": "John Doe",
    "userAvatar": "https://...",
    "text": "Amazing!",
    "createdAt": "2026-02-16T10:30:00"
  }
]
```

##### 6.6 Save Reel
```http
POST /api/v1/reels/{reelId}/save?userId={userId}
Authorization: Bearer <token>

Response: 200 OK
"Reel saved"
```

##### 6.7 Unsave Reel
```http
DELETE /api/v1/reels/{reelId}/save?userId={userId}
Authorization: Bearer <token>

Response: 200 OK
"Reel unsaved"
```

##### 6.8 Share Reel
```http
POST /api/v1/reels/{reelId}/share
Authorization: Bearer <token>

Response: 200 OK
"Reel shared"
```

##### 6.9 Track View
```http
POST /api/v1/reels/{reelId}/view
Authorization: Bearer <token>

Response: 200 OK
```

##### 6.10 Follow Photographer
```http
POST /api/v1/photographers/{photographerId}/follow?userId={userId}
Authorization: Bearer <token>

Response: 200 OK
"Following photographer"
```

##### 6.11 Unfollow Photographer
```http
DELETE /api/v1/photographers/{photographerId}/follow?userId={userId}
Authorization: Bearer <token>

Response: 200 OK
"Unfollowed photographer"
```

---

### 7. Review Service (Port 8086)

#### Base URL: `/api/v1/reviews`

⚠️ **STATUS: Needs Implementation**

##### 7.1 Create Review
```http
POST /api/v1/reviews
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "photographerId": "uuid",
  "bookingId": "uuid",
  "rating": 5,
  "title": "Exceptional Wedding Photography!",
  "comment": "Arjun captured every moment beautifully. Highly recommend!",
  "categories": {
    "professionalism": 5,
    "quality": 5,
    "communication": 5,
    "value": 4
  },
  "images": ["https://...", "https://..."]
}

Response: 201 Created
{
  "id": "uuid",
  "photographerId": "uuid",
  "bookingId": "uuid",
  "clientName": "John Doe",
  "clientAvatar": "https://...",
  "rating": 5,
  "title": "Exceptional Wedding Photography!",
  "comment": "Arjun captured every moment beautifully...",
  "categories": {
    "professionalism": 5,
    "quality": 5,
    "communication": 5,
    "value": 4
  },
  "images": ["https://..."],
  "helpful": 0,
  "createdAt": "2026-02-16T10:30:00"
}
```

##### 7.2 Get Reviews for Photographer
```http
GET /api/v1/reviews/photographer/{photographerId}?page={page}&size={size}&sort={sort}
Authorization: Bearer <token> (Optional)

Query Parameters:
- page: integer (default: 0)
- size: integer (default: 10)
- sort: recent|helpful|rating_high|rating_low (default: recent)

Response: 200 OK
{
  "reviews": [
    {
      "id": "uuid",
      "clientName": "John Doe",
      "clientAvatar": "https://...",
      "rating": 5,
      "title": "Exceptional!",
      "comment": "Amazing work...",
      "createdAt": "2026-02-16T10:30:00",
      "helpful": 23,
      "verified": true,
      "images": ["https://..."]
    }
  ],
  "totalReviews": 245,
  "averageRating": 4.8,
  "ratingDistribution": {
    "5": 180,
    "4": 45,
    "3": 15,
    "2": 3,
    "1": 2
  }
}
```

##### 7.3 Mark Review as Helpful
```http
POST /api/v1/reviews/{reviewId}/helpful
Authorization: Bearer <token>

Response: 200 OK
{
  "helpful": true,
  "totalHelpful": 24
}
```

##### 7.4 Report Review
```http
POST /api/v1/reviews/{reviewId}/report
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "reason": "INAPPROPRIATE",
  "details": "Contains offensive language"
}

Response: 200 OK
{
  "message": "Review reported successfully"
}
```

##### 7.5 Update Review
```http
PUT /api/v1/reviews/{reviewId}
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "rating": 5,
  "title": "Updated title",
  "comment": "Updated comment"
}

Response: 200 OK
{
  "message": "Review updated successfully"
}
```

##### 7.6 Delete Review
```http
DELETE /api/v1/reviews/{reviewId}
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Review deleted successfully"
}
```

##### 7.7 Get My Reviews
```http
GET /api/v1/reviews/my?page={page}&size={size}
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": "uuid",
    "photographerName": "Arjun Mehta",
    "photographerAvatar": "https://...",
    "rating": 5,
    "title": "Exceptional!",
    "comment": "Amazing work...",
    "createdAt": "2026-02-16T10:30:00"
  }
]
```

---

### 8. Payment Service (Port 8090)

#### Base URL: `/api/v1/payments`

⚠️ **STATUS: Needs Implementation**

##### 8.1 Create Payment Intent
```http
POST /api/v1/payments/intent
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "bookingId": "uuid",
  "amount": 85000.00,
  "currency": "INR",
  "paymentMethod": "RAZORPAY" // or UPI, CARD, NETBANKING
}

Response: 200 OK
{
  "paymentIntentId": "payment_intent_uuid",
  "clientSecret": "secret_key_for_frontend",
  "amount": 85000.00,
  "currency": "INR",
  "status": "PENDING"
}
```

##### 8.2 Confirm Payment
```http
POST /api/v1/payments/{paymentIntentId}/confirm
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "paymentMethod": "RAZORPAY",
  "razorpayPaymentId": "pay_xyz123",
  "razorpayOrderId": "order_xyz123",
  "razorpaySignature": "signature_xyz123"
}

Response: 200 OK
{
  "id": "payment_uuid",
  "status": "SUCCESS",
  "amount": 85000.00,
  "transactionId": "TXN123456789",
  "paidAt": "2026-02-16T10:35:00"
}
```

##### 8.3 Get Payment Details
```http
GET /api/v1/payments/{paymentId}
Authorization: Bearer <token>

Response: 200 OK
{
  "id": "payment_uuid",
  "bookingId": "booking_uuid",
  "amount": 85000.00,
  "currency": "INR",
  "status": "SUCCESS",
  "paymentMethod": "RAZORPAY",
  "transactionId": "TXN123456789",
  "paidAt": "2026-02-16T10:35:00",
  "refundable": true,
  "refundDeadline": "2026-03-08T10:35:00"
}
```

##### 8.4 Request Refund
```http
POST /api/v1/payments/{paymentId}/refund
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "reason": "Event cancelled",
  "amount": 42500.00 // Partial refund
}

Response: 200 OK
{
  "refundId": "refund_uuid",
  "status": "PROCESSING",
  "refundAmount": 42500.00,
  "estimatedCompletionDate": "2026-02-20T00:00:00"
}
```

##### 8.5 Get Payment History
```http
GET /api/v1/payments/my?page={page}&size={size}
Authorization: Bearer <token>

Response: 200 OK
{
  "payments": [
    {
      "id": "uuid",
      "bookingId": "uuid",
      "photographerName": "Arjun Mehta",
      "amount": 85000.00,
      "status": "SUCCESS",
      "paidAt": "2026-02-16T10:35:00"
    }
  ],
  "totalAmount": 255000.00
}
```

##### 8.6 Generate Invoice
```http
GET /api/v1/payments/{paymentId}/invoice
Authorization: Bearer <token>

Response: 200 OK
{
  "invoiceId": "INV-2026-001234",
  "pdfUrl": "https://cdn.lensup.com/invoices/INV-2026-001234.pdf",
  "generatedAt": "2026-02-16T10:35:00"
}
```

---

### 9. Notification Service (Port 8091)

#### Base URL: `/api/v1/notifications`

⚠️ **STATUS: Needs Implementation**

##### 9.1 Get Notifications
```http
GET /api/v1/notifications?page={page}&size={size}&unreadOnly={boolean}
Authorization: Bearer <token>

Query Parameters:
- page: integer (default: 0)
- size: integer (default: 20)
- unreadOnly: boolean (default: false)

Response: 200 OK
{
  "notifications": [
    {
      "id": "uuid",
      "type": "BOOKING_CONFIRMED",
      "title": "Booking Confirmed!",
      "message": "Your booking with Arjun Mehta has been confirmed for Mar 15, 2026",
      "imageUrl": "https://...",
      "actionUrl": "/bookings/uuid",
      "isRead": false,
      "createdAt": "2026-02-16T10:30:00"
    },
    {
      "id": "uuid",
      "type": "NEW_FOLLOWER",
      "title": "New Follower",
      "message": "Priya Sharma started following you",
      "imageUrl": "https://...",
      "actionUrl": "/profile/uuid",
      "isRead": false,
      "createdAt": "2026-02-16T09:15:00"
    }
  ],
  "unreadCount": 5,
  "totalCount": 127
}
```

##### 9.2 Mark as Read
```http
PUT /api/v1/notifications/{notificationId}/read
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Notification marked as read"
}
```

##### 9.3 Mark All as Read
```http
PUT /api/v1/notifications/read-all
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "All notifications marked as read"
}
```

##### 9.4 Delete Notification
```http
DELETE /api/v1/notifications/{notificationId}
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Notification deleted"
}
```

##### 9.5 Get Unread Count
```http
GET /api/v1/notifications/unread/count
Authorization: Bearer <token>

Response: 200 OK
{
  "unreadCount": 5
}
```

##### 9.6 WebSocket Connection for Real-time Notifications
```javascript
// WebSocket endpoint
ws://localhost:8091/ws/notifications?token={jwt_token}

// Message format received
{
  "id": "uuid",
  "type": "BOOKING_CONFIRMED",
  "title": "Booking Confirmed!",
  "message": "Your booking has been confirmed",
  "imageUrl": "https://...",
  "actionUrl": "/bookings/uuid",
  "createdAt": "2026-02-16T10:30:00"
}
```

##### 9.7 Subscribe to Push Notifications
```http
POST /api/v1/notifications/subscribe
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "deviceToken": "fcm_device_token_here",
  "platform": "WEB" // or IOS, ANDROID
}

Response: 200 OK
{
  "message": "Subscribed to push notifications"
}
```

##### 9.8 Unsubscribe from Push Notifications
```http
DELETE /api/v1/notifications/unsubscribe
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Unsubscribed from push notifications"
}
```

---

### 10. Messages/Chat Service (NEW - Needs Implementation)

#### Base URL: `/api/v1/messages`

⚠️ **STATUS: Needs Implementation**

##### 10.1 Get Conversations
```http
GET /api/v1/messages/conversations?page={page}&size={size}
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": "conversation_uuid",
    "participant": {
      "id": "uuid",
      "name": "Arjun Mehta",
      "avatar": "https://...",
      "role": "PHOTOGRAPHER",
      "isOnline": true
    },
    "lastMessage": {
      "id": "message_uuid",
      "text": "Yes, I'm available for that date",
      "sentAt": "2026-02-16T10:30:00",
      "isRead": true
    },
    "unreadCount": 0,
    "updatedAt": "2026-02-16T10:30:00"
  }
]
```

##### 10.2 Get Messages
```http
GET /api/v1/messages/conversations/{conversationId}?page={page}&size={size}
Authorization: Bearer <token>

Response: 200 OK
{
  "conversationId": "uuid",
  "participant": {
    "id": "uuid",
    "name": "Arjun Mehta",
    "avatar": "https://...",
    "isOnline": true
  },
  "messages": [
    {
      "id": "uuid",
      "senderId": "uuid",
      "text": "Hello, I'd like to book you for my wedding",
      "attachments": [],
      "sentAt": "2026-02-16T10:25:00",
      "isRead": true,
      "isSent": true
    },
    {
      "id": "uuid",
      "senderId": "photographer_uuid",
      "text": "Yes, I'm available for that date",
      "attachments": [],
      "sentAt": "2026-02-16T10:30:00",
      "isRead": true,
      "isSent": true
    }
  ]
}
```

##### 10.3 Send Message
```http
POST /api/v1/messages/conversations/{conversationId}
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "text": "Great! Can we schedule a call to discuss details?",
  "attachments": []
}

Response: 201 Created
{
  "id": "message_uuid",
  "senderId": "uuid",
  "text": "Great! Can we schedule a call to discuss details?",
  "attachments": [],
  "sentAt": "2026-02-16T10:35:00",
  "isRead": false,
  "isSent": true
}
```

##### 10.4 Mark as Read
```http
PUT /api/v1/messages/conversations/{conversationId}/read
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Messages marked as read"
}
```

##### 10.5 WebSocket for Real-time Chat
```javascript
// WebSocket endpoint
ws://localhost:8092/ws/chat?token={jwt_token}

// Message format for sending
{
  "conversationId": "uuid",
  "text": "Hello",
  "attachments": []
}

// Message format received
{
  "id": "message_uuid",
  "conversationId": "uuid",
  "senderId": "uuid",
  "text": "Hello",
  "attachments": [],
  "sentAt": "2026-02-16T10:35:00"
}
```

---

## Missing APIs & Recommendations

### High Priority (Required for MVP)

1. **User Profile Service** - Complete implementation needed
   - Profile CRUD operations
   - Avatar upload
   - Preferences management

2. **Review Service** - Complete implementation needed
   - Review CRUD
   - Rating aggregation
   - Verified booking reviews

3. **Payment Service** - Complete implementation needed
   - Razorpay integration
   - Payment workflows
   - Refund handling
   - Invoice generation

4. **Notification Service** - Complete implementation needed
   - Real-time WebSocket notifications
   - Push notification integration
   - Email notifications
   - SMS notifications (optional)

5. **Messages/Chat Service** - New service needed
   - Real-time chat
   - Conversation management
   - File attachments

### Medium Priority

6. **Analytics Service** - New service for photographer insights
   - Profile views tracking
   - Booking conversion metrics
   - Revenue analytics

7. **Media Upload Service** - CDN integration
   - Image/video upload
   - Compression and optimization
   - Cloud storage (S3/Cloudinary)

8. **Search Service** - Enhanced search
   - Elasticsearch integration
   - Full-text search
   - Geo-location based search
   - Filters and facets

### Low Priority

9. **Recommendation Service** - AI-powered recommendations
   - Photographer recommendations
   - Smart matching based on preferences

10. **Admin Service** - Admin dashboard APIs
    - User management
    - Content moderation
    - Platform analytics

---

## Frontend Integration Guide

### 1. Environment Configuration

Create `.env` file in frontend root:

```env
# API Configuration
VITE_API_GATEWAY_URL=http://localhost:8089
VITE_AUTH_SERVICE_URL=http://localhost:8081
VITE_WS_NOTIFICATION_URL=ws://localhost:8091/ws/notifications
VITE_WS_CHAT_URL=ws://localhost:8092/ws/chat

# Feature Flags
VITE_ENABLE_NOTIFICATIONS=true
VITE_ENABLE_CHAT=true
VITE_ENABLE_PAYMENTS=true

# Payment Gateway
VITE_RAZORPAY_KEY=rzp_test_xxxxx

# CDN
VITE_CDN_URL=https://cdn.lensup.com
```

### 2. API Client Setup

Create `src/lib/api-client.ts`:

```typescript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_GATEWAY_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);
```

### 3. Service Modules

#### Auth Service

Create `src/services/auth.service.ts`:

```typescript
import { apiClient } from '@/lib/api-client';

export interface SignUpRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'CLIENT' | 'PHOTOGRAPHER';
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  firstName: string;
  lastName: string;
  message: string;
}

export const authService = {
  signUp: async (data: SignUpRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/api/v1/auth/signup', data);
    return response.data;
  },

  signIn: async (data: SignInRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/api/v1/auth/signin', data);
    return response.data;
  },

  validateToken: async (): Promise<{ valid: boolean; email: string }> => {
    const response = await apiClient.get('/auth/api/v1/auth/validate');
    return response.data;
  },

  changePassword: async (data: {
    email: string;
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    await apiClient.put('/auth/api/v1/auth/change-password', data);
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    window.location.href = '/signin';
  },
};
```

#### Photographer Service

Create `src/services/photographer.service.ts`:

```typescript
import { apiClient } from '@/lib/api-client';

export interface PhotographerSearchParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  page?: number;
  size?: number;
}

export const photographerService = {
  search: async (params: PhotographerSearchParams) => {
    const response = await apiClient.get('/photographers/api/photographers', {
      params,
    });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/photographers/api/photographers/${id}`);
    return response.data;
  },

  getStats: async () => {
    const response = await apiClient.get('/photographers/api/photographers/stats');
    return response.data;
  },
};
```

#### Booking Service

Create `src/services/booking.service.ts`:

```typescript
import { apiClient } from '@/lib/api-client';

export interface CreateBookingRequest {
  photographerId: string;
  serviceType: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  venueAddress?: string;
  eventType: string;
  guestCount?: number;
  specialRequirements?: string;
  estimatedBudget: number;
}

export const bookingService = {
  create: async (data: CreateBookingRequest) => {
    const response = await apiClient.post('/bookings/api/bookings', data);
    return response.data;
  },

  getMyBookings: async (status?: string) => {
    const response = await apiClient.get('/bookings/api/bookings/my', {
      params: { status },
    });
    return response.data;
  },

  getUpcoming: async () => {
    const response = await apiClient.get('/bookings/api/bookings/my/upcoming');
    return response.data;
  },

  cancel: async (bookingId: string) => {
    await apiClient.put(`/bookings/api/bookings/${bookingId}/cancel`);
  },

  confirm: async (bookingId: string) => {
    await apiClient.put(`/bookings/api/bookings/${bookingId}/confirm`);
  },

  complete: async (bookingId: string) => {
    await apiClient.put(`/bookings/api/bookings/${bookingId}/complete`);
  },
};
```

### 4. React Query Integration

Install React Query:
```bash
npm install @tanstack/react-query
```

Create `src/hooks/useAuth.ts`:

```typescript
import { useMutation, useQuery } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { useNavigate } from 'react-router-dom';

export const useSignUp = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.signUp,
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token);
      navigate('/dashboard');
    },
  });
};

export const useSignIn = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.signIn,
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token);
      navigate('/dashboard');
    },
  });
};

export const useValidateToken = () => {
  return useQuery({
    queryKey: ['validateToken'],
    queryFn: authService.validateToken,
    retry: false,
  });
};
```

### 5. WebSocket Integration

Create `src/lib/websocket.ts`:

```typescript
import { io, Socket } from 'socket.io-client';

class NotificationSocket {
  private socket: Socket | null = null;

  connect(token: string) {
    const WS_URL = import.meta.env.VITE_WS_NOTIFICATION_URL;
    
    this.socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Notification socket connected');
    });

    this.socket.on('notification', (data) => {
      // Handle notification
      console.log('New notification:', data);
      // Show toast notification
    });

    this.socket.on('disconnect', () => {
      console.log('Notification socket disconnected');
    });
  }

  disconnect() {
    this.socket?.disconnect();
  }
}

export const notificationSocket = new NotificationSocket();
```

---

## Authentication & Authorization

### JWT Token Flow

```
1. User signs in → Backend returns JWT token
2. Frontend stores token in localStorage
3. All subsequent requests include: Authorization: Bearer {token}
4. Token is validated on every API call
5. If token expires (401), redirect to sign-in
```

### Token Structure

```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "CLIENT",
  "iat": 1708084800,
  "exp": 1708171200
}
```

### Protected Routes

```typescript
// src/components/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import { useValidateToken } from '@/hooks/useAuth';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { data, isLoading } = useValidateToken();

  if (isLoading) return <div>Loading...</div>;

  if (!data?.valid) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
};
```

---

## Error Handling Strategy

### Standard Error Response Format

All services should return errors in this format:

```json
{
  "timestamp": "2026-02-16T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/bookings",
  "errors": [
    {
      "field": "eventDate",
      "message": "Event date must be in the future"
    }
  ]
}
```

### HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation error |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 500 | Internal Server Error | Server error |

### Frontend Error Handler

```typescript
// src/lib/error-handler.ts
import { AxiosError } from 'axios';
import { toast } from '@/hooks/use-toast';

export const handleApiError = (error: unknown) => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message || 'An error occurred';
    
    toast({
      title: 'Error',
      description: message,
      variant: 'destructive',
    });
  } else {
    toast({
      title: 'Error',
      description: 'An unexpected error occurred',
      variant: 'destructive',
    });
  }
};
```

---

## Deployment & Configuration

### Development Setup

1. **Start Backend Services**
   ```bash
   cd LensUp-Backend
   docker-compose up -d
   ```

2. **Start Frontend**
   ```bash
   cd LensUp-Frontend
   npm install
   npm run dev
   ```

3. **Verify Services**
   - Eureka Dashboard: http://localhost:8761
   - API Gateway: http://localhost:8089
   - Frontend: http://localhost:5173

### API Gateway Routes Configuration

Update `LensUp-Backend/api-gateway/src/main/resources/application.properties`:

```properties
# Auth Service
spring.cloud.gateway.routes[0].id=auth-service
spring.cloud.gateway.routes[0].uri=lb://auth-service
spring.cloud.gateway.routes[0].predicates[0]=Path=/auth/**

# User Profile Service
spring.cloud.gateway.routes[1].id=user-profile-service
spring.cloud.gateway.routes[1].uri=lb://user-profile-service
spring.cloud.gateway.routes[1].predicates[0]=Path=/users/**

# Booking Service
spring.cloud.gateway.routes[2].id=booking-service
spring.cloud.gateway.routes[2].uri=lb://booking-service
spring.cloud.gateway.routes[2].predicates[0]=Path=/bookings/**

# Photographer Service
spring.cloud.gateway.routes[3].id=photographer-service
spring.cloud.gateway.routes[3].uri=lb://photographer-service
spring.cloud.gateway.routes[3].predicates[0]=Path=/photographers/**

# Feed Service
spring.cloud.gateway.routes[4].id=feed-service
spring.cloud.gateway.routes[4].uri=lb://feed-service
spring.cloud.gateway.routes[4].predicates[0]=Path=/feed/**

# Reel Service
spring.cloud.gateway.routes[5].id=reel-service
spring.cloud.gateway.routes[5].uri=lb://reel-service
spring.cloud.gateway.routes[5].predicates[0]=Path=/reels/**

# Review Service
spring.cloud.gateway.routes[6].id=review-service
spring.cloud.gateway.routes[6].uri=lb://review-service
spring.cloud.gateway.routes[6].predicates[0]=Path=/reviews/**

# Payment Service
spring.cloud.gateway.routes[7].id=payment-service
spring.cloud.gateway.routes[7].uri=lb://payment-service
spring.cloud.gateway.routes[7].predicates[0]=Path=/payments/**

# Notification Service
spring.cloud.gateway.routes[8].id=notification-service
spring.cloud.gateway.routes[8].uri=lb://notification-service
spring.cloud.gateway.routes[8].predicates[0]=Path=/notifications/**

# Messages Service
spring.cloud.gateway.routes[9].id=messages-service
spring.cloud.gateway.routes[9].uri=lb://messages-service
spring.cloud.gateway.routes[9].predicates[0]=Path=/messages/**

# CORS Configuration
spring.cloud.gateway.globalcors.corsConfigurations.[/**].allowedOrigins=http://localhost:5173
spring.cloud.gateway.globalcors.corsConfigurations.[/**].allowedMethods=GET,POST,PUT,DELETE,OPTIONS
spring.cloud.gateway.globalcors.corsConfigurations.[/**].allowedHeaders=*
spring.cloud.gateway.globalcors.corsConfigurations.[/**].allowCredentials=true
```

### CORS Configuration

Ensure all services have CORS enabled for development:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

---

## Implementation Priority

### Phase 1: Core Functionality (Week 1-2)
- ✅ Auth Service (Already implemented)
- ✅ Photographer Service (Already implemented)
- ✅ Booking Service (Already implemented)
- ⚠️ User Profile Service (Needs implementation)
- Frontend integration for above services

### Phase 2: Social Features (Week 3-4)
- ✅ Feed Service (Already implemented)
- ✅ Reel Service (Already implemented)
- ⚠️ Review Service (Needs implementation)
- Follow/Unfollow functionality
- Frontend integration

### Phase 3: Payments & Notifications (Week 5-6)
- ⚠️ Payment Service (Needs implementation)
- ⚠️ Notification Service (Needs implementation)
- Razorpay integration
- WebSocket notifications
- Frontend integration

### Phase 4: Messaging & Analytics (Week 7-8)
- ⚠️ Messages/Chat Service (Needs implementation)
- Real-time chat with WebSocket
- Analytics dashboard
- Admin features

---

## API Testing with Postman

### Authentication Flow Test

```javascript
// 1. Sign Up
POST http://localhost:8089/auth/api/v1/auth/signup
{
  "email": "test@example.com",
  "password": "Test123!",
  "firstName": "Test",
  "lastName": "User",
  "role": "CLIENT"
}

// Save token from response
// 2. Use token in subsequent requests
GET http://localhost:8089/photographers/api/photographers
Authorization: Bearer {token}
```

---

## Performance Considerations

1. **Pagination**: All list endpoints support pagination
2. **Caching**: Use Redis for frequently accessed data
3. **Rate Limiting**: Implement rate limiting on API Gateway
4. **Image Optimization**: Use CDN with lazy loading
5. **Database Indexing**: Index foreign keys and search fields

---

## Security Best Practices

1. **Never expose** internal service ports - only API Gateway
2. **Validate all inputs** on backend
3. **Use HTTPS** in production
4. **Implement rate limiting**
5. **Sanitize user inputs** to prevent XSS
6. **Use JWT with expiration**
7. **Log all security events**

---

## Monitoring & Logging

### Recommended Tools
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **Monitoring**: Prometheus + Grafana
- **APM**: Spring Boot Actuator
- **Error Tracking**: Sentry

### Health Check Endpoints

All services expose:
```
GET /actuator/health
GET /actuator/info
```

---

## Conclusion

This document provides a comprehensive blueprint for integrating LensUp-Frontend with LensUp-Backend. The architecture supports scalability, maintainability, and future enhancements.

**Next Steps:**
1. Implement missing services (User Profile, Review, Payment, Notification)
2. Update API Gateway routes
3. Integrate frontend with existing APIs
4. Add WebSocket for real-time features
5. Implement payment gateway
6. Add comprehensive error handling
7. Write integration tests
8. Deploy to staging environment

---

**Document Version**: 1.0  
**Last Updated**: February 16, 2026  
**Author**: LensUp Development Team  
**Status**: Draft - Ready for Implementation
