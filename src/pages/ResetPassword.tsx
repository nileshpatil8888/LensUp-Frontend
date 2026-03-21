import { useState, forwardRef } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Camera, Eye, EyeOff, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/auth.service";

const ResetPassword = forwardRef<HTMLDivElement>((_, ref) => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const navigate = useNavigate();
  const { toast } = useToast();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="text-center space-y-4">
          <h1 className="font-display text-3xl font-bold text-foreground">Invalid Reset Link</h1>
          <p className="font-body text-muted-foreground">
            This password reset link is invalid or has expired.
          </p>
          <Link
            to="/forgot-password"
            className="inline-block font-body text-primary hover:underline"
          >
            Request a new reset link
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    if (newPassword.length < 8) {
      toast({ title: "Password must be at least 8 characters", variant: "destructive" });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword(token, newPassword, confirmPassword);
      setIsSuccess(true);
    } catch (error: any) {
      const message = error.response?.data || "Failed to reset password. The link may have expired.";
      toast({ title: "Reset Failed", description: String(message), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-gradient-warm relative overflow-hidden">
        <div className="absolute inset-0 bg-primary-foreground/20" />
        <div className="relative z-10 max-w-md px-12 text-center">
          <Camera className="mx-auto h-16 w-16 text-primary-foreground" />
          <h2 className="mt-6 font-display text-4xl font-bold text-primary-foreground">
            New Password
          </h2>
          <p className="mt-4 font-body text-primary-foreground/80">
            Choose a strong password to secure your account.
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
          {isSuccess ? (
            <div className="text-center space-y-4">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
              <h1 className="font-display text-3xl font-bold text-foreground">Password Reset!</h1>
              <p className="font-body text-muted-foreground">
                Your password has been updated successfully. You can now sign in with your new password.
              </p>
              <Button
                onClick={() => navigate("/signin")}
                className="bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90"
              >
                Go to Sign In
              </Button>
            </div>
          ) : (
            <>
              <Link to="/signin" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Back to Sign In
              </Link>

              <h1 className="font-display text-3xl font-bold text-foreground">Set New Password</h1>
              <p className="mt-2 font-body text-muted-foreground">
                Enter your new password below.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="space-y-2">
                  <Label className="font-body text-foreground">New Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-card border-border text-foreground placeholder:text-muted-foreground pr-10"
                      autoFocus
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

                <div className="space-y-2">
                  <Label className="font-body text-foreground">Confirm Password</Label>
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </Button>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
});

ResetPassword.displayName = "ResetPassword";

export default ResetPassword;
