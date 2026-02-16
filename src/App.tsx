import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import ApertureReveal from "./components/ApertureReveal";

const Index = lazy(() => import("./pages/Index"));
const Browse = lazy(() => import("./pages/Browse"));
const PhotographerProfile = lazy(() => import("./pages/PhotographerProfile"));
const SignIn = lazy(() => import("./pages/SignIn"));
const SignUp = lazy(() => import("./pages/SignUp"));
const Bookings = lazy(() => import("./pages/ClientDashboard"));
const PhotographerDashboard = lazy(() => import("./pages/PhotographerDashboard"));
const BookingRequest = lazy(() => import("./pages/BookingRequest"));
const CollabRequest = lazy(() => import("./pages/CollabRequest"));
const Feed = lazy(() => import("./pages/Feed"));
const Reels = lazy(() => import("./pages/Reels"));
const Messages = lazy(() => import("./pages/Messages"));
const NotFound = lazy(() => import("./pages/NotFound"));


const queryClient = new QueryClient();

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

  return (
    <ApertureReveal key={location.pathname}>
      <Suspense fallback={<LoadingFallback />}>
        <Routes location={location}>
          <Route path="/" element={<Navigate to="/Home" replace />} />
          <Route path="/Home" element={<Index />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/photographer/:id" element={<PhotographerProfile />} />
          <Route path="/book/:id" element={<BookingRequest />} />
          <Route path="/collab/:id" element={<CollabRequest />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/reels" element={<Reels />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/photographer-dashboard" element={<PhotographerDashboard />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ApertureReveal>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
