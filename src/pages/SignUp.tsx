import { useState, forwardRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import { Camera, Eye, EyeOff, User, CameraIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";
import RedirectOverlay from "@/components/RedirectOverlay";
import PageMeta from "@/components/PageMeta";

type Role = "CLIENT" | "PHOTOGRAPHER" | null;

const SignUp = forwardRef<HTMLDivElement>((_, ref) => {
  const [role, setRole] = useState<Role>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ 
    firstName: "", 
    lastName: "", 
    email: "", 
    password: "" 
  });
  const { toast } = useToast();
  const { signUp, isLoading, isAuthenticated, isInitializing, user } = useAuth();
  const navigate = useNavigate();

  // Redirect already-authenticated users
  useEffect(() => {
    if (isInitializing) return; // Wait for auth state to hydrate before redirecting
    if (isAuthenticated && user) {
      const dest = user.role === UserRole.PHOTOGRAPHER
        ? '/photographer-dashboard'
        : user.role === UserRole.ADMIN
        ? '/admin'
        : '/bookings';
      navigate(dest, { replace: true });
    }
  }, [isAuthenticated, user, isInitializing, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      toast({ title: "Please select a role", variant: "destructive" });
      return;
    }
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    if (form.password.length < 8) {
      toast({ title: "Password must be at least 8 characters", variant: "destructive" });
      return;
    }

    try {
      await signUp({
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        role: role as UserRole,
      });
      // Navigation is handled by AuthContext
    } catch (error: any) {
      console.error('Sign up error:', error);
      // Show error toast as backup — AuthContext.onError may not fire when mutateAsync rejects
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to create account. Please try again.';
      toast({
        title: 'Sign up failed',
        description: message,
        variant: 'destructive',
      });
    }
  };

  return (
    <>
    <PageMeta title="Sign Up" description="Create your SnapzEra account and start booking photographers." />
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-gradient-warm relative overflow-hidden">
        <div className="absolute inset-0 bg-primary-foreground/20" />
        <div className="relative z-10 max-w-md px-12 text-center">
          <Camera className="mx-auto h-16 w-16 text-primary-foreground" />
          <h2 className="mt-6 font-display text-4xl font-bold text-primary-foreground">
            Join SnapzEra
          </h2>
          <p className="mt-4 font-body text-primary-foreground/80">
            Whether you're hiring or shooting — your journey starts here.
          </p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex w-full items-center justify-center bg-background px-6 py-12 lg:w-1/2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link to="/Home" className="mb-8 flex items-center gap-2 lg:hidden">
            <Camera className="h-6 w-6 text-primary" />
            <span className="font-display text-xl font-semibold text-foreground">SnapzEra</span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-foreground">Create Account</h1>
          <p className="mt-2 font-body text-muted-foreground">
            Already have an account?{" "}
            <Link to="/signin" className="text-primary hover:underline">Sign in</Link>
          </p>

          {/* Role selection */}
          <div className="mt-8">
            <Label className="font-body text-foreground">I am a…</Label>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("CLIENT")}
                className={`flex flex-col items-center gap-2 rounded-lg border p-5 transition-all ${
                  role === "CLIENT"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30"
                }`}
              >
                <User className="h-8 w-8" />
                <span className="font-body text-sm font-medium">Client</span>
                <span className="font-body text-xs opacity-70">Hiring a photographer</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("PHOTOGRAPHER")}
                className={`flex flex-col items-center gap-2 rounded-lg border p-5 transition-all ${
                  role === "PHOTOGRAPHER"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30"
                }`}
              >
                <CameraIcon className="h-8 w-8" />
                <span className="font-body text-sm font-medium">Photographer</span>
                <span className="font-body text-xs opacity-70">Showcasing my work</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label className="font-body text-foreground">First Name</Label>
              <Input
                placeholder="John"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Last Name</Label>
              <Input
                placeholder="Doe"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Email</Label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 8 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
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
              disabled={!role || isLoading}
              className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>

            <p className="font-body text-xs text-center text-muted-foreground">
              By signing up you agree to our{" "}
              <span className="text-primary cursor-pointer hover:underline" onClick={() => toast({ title: 'Terms of Service', description: 'Full terms will be available at launch.' })}>Terms</span> and{" "}
              <span className="text-primary cursor-pointer hover:underline" onClick={() => toast({ title: 'Privacy Policy', description: 'Full privacy policy will be available at launch.' })}>Privacy Policy</span>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
    </>
  );
});

SignUp.displayName = "SignUp";

export default SignUp;
