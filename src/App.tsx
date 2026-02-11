import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Browse from "./pages/Browse";
import PhotographerProfile from "./pages/PhotographerProfile";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ClientDashboard from "./pages/ClientDashboard";
import PhotographerDashboard from "./pages/PhotographerDashboard";
import BookingRequest from "./pages/BookingRequest";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/photographer/:id" element={<PhotographerProfile />} />
          <Route path="/book/:id" element={<BookingRequest />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/client-dashboard" element={<ClientDashboard />} />
          <Route path="/photographer-dashboard" element={<PhotographerDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
