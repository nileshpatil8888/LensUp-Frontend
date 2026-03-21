import { useState, forwardRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Camera, Mail, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/auth.service";

const ForgotPassword = forwardRef<HTMLDivElement>((_, ref) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast({ title: "Please enter your email", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      setIsSubmitted(true);
    } catch {
      // Always show success to prevent email enumeration
      setIsSubmitted(true);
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
            Reset Your Password
          </h2>
          <p className="mt-4 font-body text-primary-foreground/80">
            We'll send you a link to get back into your account.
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
          <Link to="/signin" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>

          {isSubmitted ? (
            <div className="text-center space-y-4">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
              <h1 className="font-display text-3xl font-bold text-foreground">Check Your Email</h1>
              <p className="font-body text-muted-foreground">
                If an account exists for <strong>{email}</strong>, we've sent a password reset link.
                The link expires in 15 minutes.
              </p>
              <p className="font-body text-sm text-muted-foreground">
                Didn't receive it? Check your spam folder or{" "}
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="text-primary hover:underline"
                >
                  try again
                </button>.
              </p>
            </div>
          ) : (
            <>
              <h1 className="font-display text-3xl font-bold text-foreground">Forgot Password</h1>
              <p className="mt-2 font-body text-muted-foreground">
                Enter your email and we'll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="space-y-2">
                  <Label className="font-body text-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email Address
                    </div>
                  </Label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                    autoFocus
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
                      Sending...
                    </>
                  ) : (
                    "Send Reset Link"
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

ForgotPassword.displayName = "ForgotPassword";

export default ForgotPassword;
