import { useState, forwardRef, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import { Camera, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";

import RedirectOverlay from "@/components/RedirectOverlay";

const SignIn = forwardRef<HTMLDivElement>((_, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { signIn, isLoading, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Redirect already-authenticated users to their dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      const dest = user.role === UserRole.PHOTOGRAPHER ? '/photographer-dashboard' : '/bookings';
      navigate(dest, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Check if redirected due to expired token
  useEffect(() => {
    const reason = searchParams.get('reason');
    if (reason === 'expired' || reason === 'unauthorized') {
      toast({
        title: "Session Expired",
        description: "Your session has expired. Please sign in again.",
        variant: "destructive",
      });
    }
  }, [searchParams, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    try {
      await signIn({ email, password });
      // Navigation is handled by AuthContext
    } catch (error) {
      // Error handling is done in AuthContext
      console.error('Sign in error:', error);
    }
  };

  return (
    <>
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-gradient-warm relative overflow-hidden">
        <div className="absolute inset-0 bg-primary-foreground/20" />
        <div className="relative z-10 max-w-md px-12 text-center">
          <Camera className="mx-auto h-16 w-16 text-primary-foreground" />
          <h2 className="mt-6 font-display text-4xl font-bold text-primary-foreground">
            Welcome Back
          </h2>
          <p className="mt-4 font-body text-primary-foreground/80">
            Connect with world-class photographers or showcase your talent to thousands of clients.
          </p>
        </div>
      </div>

      {/* Right – form */}
      <div className="flex w-full items-center justify-center bg-background px-6 lg:w-1/2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link to="/Home" className="mb-8 flex items-center gap-2 lg:hidden">
            <Camera className="h-6 w-6 text-primary" />
            <span className="font-display text-xl font-semibold text-foreground">Snapzera</span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-foreground">Sign In</h1>
          <p className="mt-2 font-body text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary hover:underline">Sign up</Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label className="font-body text-foreground">Email</Label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="font-body text-foreground">Password</Label>
                <button 
                  type="button" 
                  className="font-body text-xs text-primary hover:underline"
                  onClick={() => toast({ title: 'Password reset coming soon', description: 'Contact support at help@lensup.com for now.' })}
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-card border-border text-foreground placeholder:text-muted-foreground pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-3 font-body text-xs text-muted-foreground">or continue with</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="border-border font-body text-foreground hover:bg-secondary"
                disabled
                title="Google sign-in coming soon"
              >
                Google
              </Button>
              <Button
                variant="outline"
                className="border-border font-body text-foreground hover:bg-secondary"
                disabled
                title="Apple sign-in coming soon"
              >
                Apple
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
    </>
  );
});

SignIn.displayName = "SignIn";

export default SignIn;
