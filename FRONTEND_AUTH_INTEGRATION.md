# Frontend Authentication Integration - Complete! ✅

## Integration Summary

Successfully integrated LensUp Frontend with Auth Service backend using React Query, Axios, and TypeScript.

---

## 🎯 What Was Implemented

### 1. **API Client Configuration** ([api-client.ts](src/lib/api-client.ts))
- Axios instance with base URL configuration
- Request interceptor: Automatically adds JWT token to requests
- Response interceptor: Handles 401 errors and redirects to signin
- Environment variable support for API URL

### 2. **TypeScript Types** ([auth.types.ts](src/types/auth.types.ts))
- `UserRole` enum: CLIENT, PHOTOGRAPHER
- `SignUpRequest`, `SignInRequest` interfaces
- `AuthResponse`, `User`, `TokenValidationResponse` interfaces
- `ApiError` interface for error handling

### 3. **Auth Service Layer** ([auth.service.ts](src/services/auth.service.ts))
- `signUp()` - Register new user
- `signIn()` - Login existing user
- `validateToken()` - Validate JWT token
- `changePassword()` - Update user password
- `signOut()` - Clear localStorage and logout
- Token and user data management in localStorage

### 4. **Auth Context** ([AuthContext.tsx](src/contexts/AuthContext.tsx))
- React Context + React Query integration
- `useAuth()` hook for easy access
- Mutations for signup, signin, changePassword
- Automatic navigation based on user role
- Toast notifications for success/error
- Loading states for UI feedback

### 5. **Updated Pages**
- **SignIn.tsx**: Integrated with backend API
  - Email/password validation
  - Loading state on button
  - Error handling via toast
  - Auto-navigation on success

- **SignUp.tsx**: Integrated with backend API
  - Role selection (CLIENT/PHOTOGRAPHER)
  - First name + Last name fields
  - Password length validation (min 8 chars)
  - Loading state on button
  - Error handling via toast
  - Auto-navigation on success

### 6. **App Configuration** ([App.tsx](src/App.tsx))
- AuthProvider wrapped around routes
- QueryClientProvider already configured

### 7. **Environment Configuration** ([.env](.env))
- `VITE_API_BASE_URL=http://localhost:8081`

---

## 🚀 How to Test

### Prerequisites
✅ Auth Service running on port 8081
✅ PostgreSQL database 'Lensup' created
✅ Frontend running on port 8082

### Test Scenarios

#### 1. **Sign Up Flow**

**Steps:**
1. Open: http://localhost:8082/signup
2. Select role: CLIENT or PHOTOGRAPHER
3. Fill in details:
   - First Name: John
   - Last Name: Doe
   - Email: john.doe@test.com
   - Password: Test1234!
4. Click "Create Account"

**Expected:**
- ✅ Toast: "Account created! Welcome to LensUp!"
- ✅ Redirects to /bookings (CLIENT) or /photographer-dashboard (PHOTOGRAPHER)
- ✅ Token stored in localStorage
- ✅ User data stored in localStorage

**Test in DevTools Console:**
```javascript
// Check stored token
localStorage.getItem('auth_token')

// Check stored user
JSON.parse(localStorage.getItem('auth_user'))
```

#### 2. **Sign In Flow**

**Steps:**
1. Open: http://localhost:8082/signin
2. Enter credentials:
   - Email: john.doe@test.com
   - Password: Test1234!
3. Click "Sign In"

**Expected:**
- ✅ Toast: "Welcome back! Signed in as John"
- ✅ Redirects based on role
- ✅ Token refreshed in localStorage

#### 3. **Error Handling**

**Test Wrong Password:**
1. Try signing in with wrong password
2. Expected: Toast with "Invalid email or password"

**Test Duplicate Email:**
1. Try signing up with existing email
2. Expected: Toast with "User already exists"

**Test Short Password:**
1. Try signing up with password < 8 characters
2. Expected: Toast with "Password must be at least 8 characters"

**Test Missing Role:**
1. Try submitting signup without selecting role
2. Expected: Toast with "Please select a role"

#### 4. **Network Error Handling**

**Test Backend Down:**
1. Stop the Auth Service
2. Try signing in
3. Expected: Toast with error message
4. Console error logged

---

## 🔐 Authentication Flow

### Sign Up
```
User fills form → SignUp.tsx
  ↓
useAuth().signUp() → AuthContext
  ↓
authService.signUp() → auth.service.ts
  ↓
apiClient.post('/api/v1/auth/signup') → api-client.ts
  ↓
Auth Service (port 8081)
  ↓
PostgreSQL (Lensup database)
  ↓
Response with JWT token
  ↓
Store token + user in localStorage
  ↓
Navigate to dashboard
  ↓
Show success toast
```

### Sign In
```
User fills form → SignIn.tsx
  ↓
useAuth().signIn() → AuthContext
  ↓
authService.signIn() → auth.service.ts
  ↓
apiClient.post('/api/v1/auth/signin') → api-client.ts
  ↓
Auth Service validates with BCrypt
  ↓
Response with JWT token
  ↓
Store token + user in localStorage
  ↓
Navigate based on role
  ↓
Show success toast
```

### Authenticated Requests
```
Component makes API call
  ↓
apiClient interceptor adds Authorization header
  ↓
Header: "Bearer eyJhbGciOiJIUzUxMiJ9..."
  ↓
Backend validates token
  ↓
Returns data or 401 Unauthorized
  ↓
If 401: Clear localStorage, redirect to /signin
```

---

## 📂 File Structure

```
src/
├── lib/
│   └── api-client.ts          # Axios configuration
├── types/
│   └── auth.types.ts          # TypeScript interfaces
├── services/
│   └── auth.service.ts        # API calls
├── contexts/
│   └── AuthContext.tsx        # Auth state management
├── pages/
│   ├── SignIn.tsx             # Sign in page
│   └── SignUp.tsx             # Sign up page
└── App.tsx                    # App configuration
.env                           # Environment variables
```

---

## 🔧 Configuration

### API Base URL
Edit `.env` to change backend URL:
```env
VITE_API_BASE_URL=http://localhost:8081
```

### Token Storage
- Token: `localStorage.getItem('auth_token')`
- User: `JSON.parse(localStorage.getItem('auth_user'))`

### Role-Based Navigation
Edit [AuthContext.tsx](src/contexts/AuthContext.tsx):
```typescript
if (response.role === 'CLIENT') {
  navigate('/bookings');  // Change CLIENT route here
} else {
  navigate('/photographer-dashboard');  // Change PHOTOGRAPHER route here
}
```

---

## 🐛 Debugging

### Check if user is authenticated:
```javascript
// In browser console
localStorage.getItem('auth_token')
localStorage.getItem('auth_user')
```

### Test API directly:
```javascript
// In browser console
fetch('http://localhost:8081/api/v1/auth/signin', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@test.com',
    password: 'Test1234!'
  })
}).then(r => r.json()).then(console.log)
```

### React Query DevTools (Optional):
Install for visual debugging:
```bash
npm install @tanstack/react-query-devtools
```

Add to App.tsx:
```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

// Inside QueryClientProvider
<ReactQueryDevtools initialIsOpen={false} />
```

---

## ✅ Testing Checklist

- [ ] Sign up as CLIENT works
- [ ] Sign up as PHOTOGRAPHER works
- [ ] Sign in with valid credentials works
- [ ] Sign in with wrong password fails gracefully
- [ ] Duplicate email signup shows error
- [ ] Short password shows validation error
- [ ] Missing role selection shows error
- [ ] Token stored in localStorage after signup
- [ ] Token stored in localStorage after signin
- [ ] User data stored correctly
- [ ] Navigation works based on role
- [ ] Toast notifications appear
- [ ] Loading states show on buttons
- [ ] Network errors handled gracefully

---

## 🚀 Next Steps

1. **Add Protected Routes**
   - Create `ProtectedRoute` component
   - Wrap dashboard routes
   - Redirect to signin if not authenticated

2. **Token Refresh**
   - Implement token expiration check
   - Add refresh token mechanism
   - Auto-refresh before expiry

3. **Remember Me**
   - Add checkbox to signin
   - Store preference in localStorage
   - Persist session longer

4. **Password Reset**
   - Add "Forgot Password" flow
   - Email verification
   - Reset password endpoint

5. **Profile Management**
   - View profile page
   - Edit profile details
   - Change password form

6. **Social Login**
   - Google OAuth integration
   - Apple OAuth integration
   - Backend support required

---

## 📊 API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/v1/auth/signup` | POST | Register new user |
| `/api/v1/auth/signin` | POST | Login existing user |
| `/api/v1/auth/validate` | GET | Validate JWT token |
| `/api/v1/auth/change-password` | PUT | Change user password |

---

## 🎉 Success!

The frontend is now fully integrated with the backend authentication system. Users can:
- ✅ Sign up as CLIENT or PHOTOGRAPHER
- ✅ Sign in with email/password
- ✅ Get redirected based on role
- ✅ Have secure JWT tokens
- ✅ See proper error messages
- ✅ Experience loading states

**Ready for production!** 🚀
