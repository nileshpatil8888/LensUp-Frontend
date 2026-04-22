import { Suspense, lazy, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import ApertureReveal from "./components/ApertureReveal";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import RoleGuard from "./components/auth/RoleGuard";
import ErrorBoundary from "./components/ErrorBoundary";
import MobileNav from "./components/MobileNav";
import { UserRole } from "./types/auth.types";

const isMaintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === "true";

// Ping backend on load to wake Render free-tier from sleep
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';
function useBackendWakeUp() {
  useEffect(() => {
    fetch(`${API_BASE}/actuator/health`, { method: 'GET', mode: 'cors' }).catch(() => {});
  }, []);
}

const ComingSoon = lazy(() => import("./pages/ComingSoon"));
const Index = lazy(() => import("./pages/Index"));
const Browse = lazy(() => import("./pages/Browse"));
const PhotographerProfile = lazy(() => import("./pages/PhotographerProfile"));
const SignIn = lazy(() => import("./pages/SignIn"));
const SignUp = lazy(() => import("./pages/SignUp"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const Bookings = lazy(() => import("./pages/ClientDashboard"));
const PhotographerDashboard = lazy(() => import("./pages/PhotographerDashboard"));
const BookingRequest = lazy(() => import("./pages/BookingRequest"));
const CollabRequest = lazy(() => import("./pages/CollabRequest"));
const Feed = lazy(() => import("./pages/Feed"));
const Reels = lazy(() => import("./pages/Reels"));
const Messages = lazy(() => import("./pages/Messages"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AccessDenied = lazy(() => import("./pages/AccessDenied"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));
const UpiPayment = lazy(() => import("./pages/UpiPayment"));
const PhotographerOnboarding = lazy(() => import("./pages/PhotographerOnboarding"));


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,       // 2 minutes
      retry: 3,
      retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 8000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

const LoadingFallback = () => (
  <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
    <div className="flex items-center gap-2">
      <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
      <span className="font-body text-sm">Loading...</span>
    </div>
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  useBackendWakeUp();

  return (
    <ApertureReveal key={location.pathname}>
      <Suspense fallback={<LoadingFallback />}>
        <Routes location={location}>
          <Route path="/" element={<Navigate to="/Home" replace />} />
          <Route path="/Home" element={<Index />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/photographer/:id" element={<PhotographerProfile />} />
          <Route path="/book/:id" element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={[UserRole.CLIENT]}>
                <BookingRequest />
              </RoleGuard>
            </ProtectedRoute>
          } />
          <Route path="/collab/:id" element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]}>
                <CollabRequest />
              </RoleGuard>
            </ProtectedRoute>
          } />
          <Route path="/feed" element={<Feed />} />
          <Route path="/reels" element={<Reels />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/profile/edit" element={<Navigate to="/settings" replace />} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/bookings" element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={[UserRole.CLIENT]}>
                <Bookings />
              </RoleGuard>
            </ProtectedRoute>
          } />
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
          {/* UPI Payment — protected, client only. bookingId used to load QR from sessionStorage */}
          <Route path="/payment/upi/:bookingId" element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={[UserRole.CLIENT]}>
                <UpiPayment />
              </RoleGuard>
            </ProtectedRoute>
          } />
          <Route path="/photographer-dashboard" element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]}>
                <PhotographerDashboard />
              </RoleGuard>
            </ProtectedRoute>
          } />
          <Route path="/onboarding" element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]}>
                <PhotographerOnboarding />
              </RoleGuard>
            </ProtectedRoute>
          } />

          <Route path="/access-denied" element={<AccessDenied />} />
          <Route path="/admin" element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={[UserRole.ADMIN]}>
                <AdminPanel />
              </RoleGuard>
            </ProtectedRoute>
          } />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ApertureReveal>
  );
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          {isMaintenanceMode ? (
            <Suspense fallback={<LoadingFallback />}>
              <ComingSoon />
            </Suspense>
          ) : (
            <AuthProvider>
              <AnimatedRoutes />
              <MobileNav />
            </AuthProvider>
          )}
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
