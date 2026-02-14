import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import ApertureReveal from "./components/ApertureReveal";

import Index from "./pages/Index";
import Browse from "./pages/Browse";
import PhotographerProfile from "./pages/PhotographerProfile";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Bookings from "./pages/ClientDashboard";
import PhotographerDashboard from "./pages/PhotographerDashboard";
import BookingRequest from "./pages/BookingRequest";
import CollabRequest from "./pages/CollabRequest";
import Feed from "./pages/Feed";
import Reels from "./pages/Reels";
import Messages from "./pages/Messages";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <ApertureReveal key={location.pathname}>
      <Routes location={location}>
        <Route path="/" element={<Index />} />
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
