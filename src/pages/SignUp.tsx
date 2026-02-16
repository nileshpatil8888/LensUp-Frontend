import { useState, forwardRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import { Camera, Eye, EyeOff, User, CameraIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import RedirectOverlay from "@/components/RedirectOverlay";

type Role = "client" | "photographer" | null;

const SignUp = forwardRef<HTMLDivElement>((_, ref) => {
  const [role, setRole] = useState<Role>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", location: "" });
  const [redirecting, setRedirecting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      toast({ title: "Please select a role", variant: "destructive" });
      return;
    }
    if (!form.name || !form.email || !form.password) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    setRedirecting(true);
  };

  return (
    <>
    <RedirectOverlay
      active={redirecting}
      message="Account Created!"
      subMessage="Redirecting you to sign in…"
      to="/signin"
      icon="success"
    />
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-gradient-warm relative overflow-hidden">
        <div className="absolute inset-0 bg-primary-foreground/20" />
        <div className="relative z-10 max-w-md px-12 text-center">
          <Camera className="mx-auto h-16 w-16 text-primary-foreground" />
          <h2 className="mt-6 font-display text-4xl font-bold text-primary-foreground">
            Join Snapzera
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
            <span className="font-display text-xl font-semibold text-foreground">Snapzera</span>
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
                onClick={() => setRole("client")}
                className={`flex flex-col items-center gap-2 rounded-lg border p-5 transition-all ${
                  role === "client"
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
                onClick={() => setRole("photographer")}
                className={`flex flex-col items-center gap-2 rounded-lg border p-5 transition-all ${
                  role === "photographer"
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
              <Label className="font-body text-foreground">Full Name</Label>
              <Input
                placeholder="John Doe"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              <Label className="font-body text-foreground">Location</Label>
              <Input
                placeholder="City, State"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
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
              disabled={!role}
              className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              Create Account
            </Button>

            <p className="font-body text-xs text-center text-muted-foreground">
              By signing up you agree to our{" "}
              <span className="text-primary cursor-pointer hover:underline">Terms</span> and{" "}
              <span className="text-primary cursor-pointer hover:underline">Privacy Policy</span>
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
