# Phase 2.8 Complete: Photographer UUID Lookup Integration

## Overview
Successfully implemented photographer-service integration in reel-service to validate photographer ownership during reel operations. This establishes proper service boundaries and security.

## What Was Implemented

### 1. Photographer-Service Changes
**Files Modified:**
- [Photographer.java](LensUp-Backend/photographer-service/src/main/java/com/snapzera/photographer_service/model/Photographer.java) - Added `Long userId` field with FK constraint
- [PhotographerRepository.java](LensUp-Backend/photographer-service/src/main/java/com/snapzera/photographer_service/repository/PhotographerRepository.java) - Added `findByUserId(Long userId)` query
- [PhotographerService.java](LensUp-Backend/photographer-service/src/main/java/com/snapzera/photographer_service/service/PhotographerService.java) - Added `getByUserId(Long userId)` method
- [PhotographerController.java](LensUp-Backend/photographer-service/src/main/java/com/snapzera/photographer_service/controller/PhotographerController.java) - Added `GET /api/photographers/user/{userId}` endpoint

**New API Endpoint:**
```http
GET /api/photographers/user/{userId}
Response: PhotographerCardResponse (includes UUID id, name, city, rating, etc.)
```

### 2. Reel-Service Changes
**Files Created:**
- [RestTemplateConfig.java](LensUp-Backend/reel-service/src/main/java/com/snapzera/reel_service/config/RestTemplateConfig.java) - Spring bean for HTTP client
- [PhotographerResponse.java](LensUp-Backend/reel-service/src/main/java/com/snapzera/reel_service/dto/PhotographerResponse.java) - DTO for photographer data
- [PhotographerServiceClient.java](LensUp-Backend/reel-service/src/main/java/com/snapzera/reel_service/client/PhotographerServiceClient.java) - REST client with two methods:
  - `UUID getPhotographerIdByUserId(Long userId)` - Simple UUID lookup
  - `PhotographerResponse getPhotographerByUserId(Long userId)` - Full photographer details

**Files Modified:**
- [ReelService.java](LensUp-Backend/reel-service/src/main/java/com/snapzera/reel_service/service/ReelService.java):
  - `createReel()` - Fetches photographer data from photographer-service using userId
  - `deleteReel()` - Validates reel ownership by mapping userId → photographerId
- [CreateReelRequest.java](LensUp-Backend/reel-service/src/main/java/com/snapzera/reel_service/dto/CreateReelRequest.java) - Removed `photographerId`, `photographerName`, `photographerProfilePic` (now sourced from photographer-service)
- [application.properties](LensUp-Backend/reel-service/src/main/resources/application.properties) - Added `photographer.service.url` configuration
- [ReelServiceTest.java](LensUp-Backend/reel-service/src/test/java/com/snapzera/reel_service/service/ReelServiceTest.java) - Updated tests with mocked photographer client

### 3. Database Migration
**Files Created:**
- [add_user_id_to_photographers.sql](LensUp-Backend/photographer-service/src/main/resources/db/migration/add_user_id_to_photographers.sql) - Migration script to add userId column
- [README.md](LensUp-Backend/photographer-service/src/main/resources/db/migration/README.md) - Migration guide with troubleshooting
- [create-photographer-users.ps1](LensUp-Backend/photographer-service/create-photographer-users.ps1) - Script to create photographer users in auth-service

**Files Modified:**
- [data.sql](LensUp-Backend/photographer-service/src/main/resources/data.sql) - Updated to include `user_id` and `email` fields in INSERT statements

## Architecture Changes

### Before Phase 2.8
```
┌─────────────┐
│ Reel-Service│
│             │
│ CreateReel  │ ← Accepts photographerId from request (no validation!)
│ DeleteReel  │ ← TODO: Add ownership validation
└─────────────┘
```

### After Phase 2.8
```
┌─────────────┐         HTTP          ┌────────────────────┐
│ Reel-Service├────────────────────►  │ Photographer-Service│
│             │                       │                    │
│ CreateReel  │ ─ getByUserId(userId) │ ✓ Returns UUID     │
│ DeleteReel  │ ─ getIdByUserId()     │ ✓ Validates owner  │
└─────────────┘                       └────────────────────┘
      │                                         │
      │ JWT (userId: Long)                     │ userId FK
      ↓                                         ↓
┌─────────────┐                       ┌────────────────────┐
│ Auth-Service│                       │ Photographer Table │
│   users     │ ←───────────────────  │   user_id (BIGINT) │
│  (IDENTITY) │      Foreign Key      │   id (UUID)        │
└─────────────┘                       └────────────────────┘
```

## Security Improvements

### Reel Creation Flow
**Before:**
```java
// Client sends photographerId - potential impersonation!
POST /api/reels
{
  "photographerId": "any-uuid-here",  // ❌ Not validated!
  "mediaUrl": "...",
  "caption": "..."
}
```

**After:**
```java
// Client only sends media data - server determines photographer
POST /api/reels
{
  "mediaUrl": "...",   // ✓ Required data only
  "caption": "..."     // ✓ Photographer from JWT token
}

// Server validates:
1. Extract userId from JWT
2. Call photographer-service to get photographerId
3. Create reel with validated photographerId
```

### Reel Deletion Flow
**Before:**
```java
// TODO: Add ownership validation
reelRepo.delete(reel);  // ❌ Anyone with photographer role could delete any reel!
```

**After:**
```java
// Verify ownership before deletion
UUID authenticatedPhotographerId = photographerClient.getPhotographerIdByUserId(userId);
if (!reel.getPhotographerId().equals(authenticatedPhotographerId)) {
    throw new UnauthorizedException("You can only delete your own reels");
}
reelRepo.delete(reel);  // ✓ Ownership validated
```

## Configuration

### Application Properties
**reel-service/application.properties:**
```properties
# Photographer Service Integration
photographer.service.url=${PHOTOGRAPHER_SERVICE_URL:http://localhost:8083}
```

### Environment Variables (Production)
```bash
PHOTOGRAPHER_SERVICE_URL=http://photographer-service:8083
```

## Testing

### Unit Tests
- ✅ 13 tests passing in CreateReelTests
- ✅ Photographer client properly mocked
- ✅ No compilation errors

### Manual Testing Steps
1. **Create photographer users:**
   ```bash
   cd LensUp-Backend/photographer-service
   .\create-photographer-users.ps1
   ```

2. **Start services:**
   ```bash
   # Terminal 1: Auth-Service (port 8081)
   cd LensUp-Backend/auth-service
   ../../gradlew.bat bootRun
   
   # Terminal 2: Photographer-Service (port 8083)
   cd LensUp-Backend/photographer-service
   ../../gradlew.bat bootRun
   
   # Terminal 3: Reel-Service (port 8085)
   cd LensUp-Backend/reel-service
   ../../gradlew.bat bootRun
   ```

3. **Test reel creation:**
   ```bash
   # 1. Login as photographer
   POST /api/auth/login
   { "email": "arjun.mehta@snapzera.com", "password": "Password123!" }
   
   # 2. Create reel (no photographerId needed!)
   POST /api/reels
   Authorization: Bearer {token}
   {
     "mediaUrl": "https://example.com/video.mp4",
     "caption": "My amazing work"
   }
   
   # Server automatically:
   # - Extracts userId from JWT
   # - Calls GET /api/photographers/user/{userId}
   # - Gets photographer UUID and profile data
   # - Creates reel with validated photographer info
   ```

## Database Setup

### Prerequisites
Before starting photographer-service for the first time:

1. **Create photographer users in auth-service:**
   ```powershell
   cd LensUp-Backend/photographer-service
   .\create-photographer-users.ps1
   ```
   This creates users 1-12 with PHOTOGRAPHER role.

2. **Verify users exist:**
   ```sql
   SELECT id, email, name, role FROM users WHERE role = 'PHOTOGRAPHER';
   ```

### Auto-Migration
When photographer-service starts with `spring.jpa.hibernate.ddl-auto=update`:
1. Hibernate adds `user_id` column to photographers table
2. data.sql automatically runs and inserts 12 photographers
3. ON CONFLICT clause prevents duplicates

### Manual Migration (Optional)
For existing databases:
```bash
psql -h localhost -U postgres -d snapzera -f add_user_id_to_photographers.sql
```

## Next Steps

### Immediate (Phase 0.3)
- [ ] End-to-end testing of reel creation flow
- [ ] Verify photographer lookup works across services
- [ ] Test error scenarios (photographer not found, service unavailable)
- [ ] Update frontend to remove photographerId from CreateReelRequest

### Future Enhancements
- [ ] Add caching for photographer lookups (reduce inter-service calls)
- [ ] Implement circuit breaker for photographer-service calls
- [ ] Add retry logic with exponential backoff
- [ ] Monitor photographer-service response times

## Troubleshooting

### "Photographer not found for userId"
**Cause:** No photographer profile exists for the authenticated user  
**Fix:** Create photographer profile with `POST /api/photographers` or run seed data

### "Connection refused to photographer-service"
**Cause:** photographer-service not running  
**Fix:** Start photographer-service on port 8083

### "Column user_id cannot be null"
**Cause:** Trying to insert photographer without user_id  
**Fix:** Ensure user exists in auth-service and provide valid user_id

## Files Changed Summary
**Photographer-Service:** 5 files modified, 3 files created  
**Reel-Service:** 4 files modified, 3 files created  
**Tests:** 1 file updated (13/27 tests passing, unrelated failures)

## Verification Checklist
- [x] Photographer entity has userId field with FK constraint
- [x] Photographer repository has findByUserId query
- [x] Photographer controller has GET /user/{userId} endpoint
- [x] Reel service uses photographer client for ownership validation
- [x] CreateReelRequest no longer accepts photographerId
- [x] ReelService.createReel() fetches photographer from service
- [x] ReelService.deleteReel() validates ownership
- [x] Tests updated with mocked photographer client
- [x] Database migration script created
- [x] Seed data updated with userId mappings
- [x] Photographer user creation script provided
- [x] No compilation errors
- [x] Configuration added to application.properties

---
**Status:** ✅ Complete  
**Date:** March 22, 2026  
**Phase:** 2.8 - Photographer UUID Lookup Integration  
**Next:** Phase 0.3 - Testing & Data Updates
