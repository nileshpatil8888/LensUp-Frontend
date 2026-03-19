import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { Camera, User, ArrowLeft, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/auth.service";
import { UpdateProfileRequest } from "@/types/auth.types";

const EditProfile = () => {
  const { user, isAuthenticated, isInitializing, getUserProfile } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ firstName?: string; lastName?: string }>({});
  const { toast } = useToast();
  const navigate = useNavigate();

  // Redirect to signin if not authenticated
  useEffect(() => {
    if (isInitializing) {
      return;
    }
    
    if (!isAuthenticated || !user) {
      console.warn("User not authenticated, redirecting to signin");
      navigate('/signin', { replace: true });
      return;
    }
  }, [isAuthenticated, user, navigate, isInitializing]);

  // Load current profile data
  useEffect(() => {
    const loadProfile = async () => {
      if (!isAuthenticated || !user) {
        return;
      }

      try {
        const profile = await getUserProfile();
        setFirstName(profile.firstName);
        setLastName(profile.lastName);
      } catch (error: any) {
        console.error("Failed to load profile:", error);
        toast({
          title: "Error",
          description: "Failed to load profile data",
          variant: "destructive",
        });
        // Navigate back to profile if can't load data
        navigate('/profile');
      }
    };

    loadProfile();
  }, [getUserProfile, isAuthenticated, user, toast, navigate]);

  const validateForm = (): boolean => {
    const newErrors: { firstName?: string; lastName?: string } = {};

    // First name validation
    if (!firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    } else if (firstName.trim().length > 50) {
      newErrors.firstName = "First name must not exceed 50 characters";
    }

    // Last name validation
    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    } else if (lastName.trim().length > 50) {
      newErrors.lastName = "Last name must not exceed 50 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const updateData: UpdateProfileRequest = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };

      const updatedProfile = await authService.updateProfile(updateData);

      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });

      console.log("Profile updated successfully:", updatedProfile);

      // Navigate back to profile page
      navigate('/profile');
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      
      let errorMessage = "Failed to update profile. Please try again.";
      
      if (error.response?.status === 401) {
        errorMessage = "Your session has expired. Please sign in again.";
        navigate('/signin');
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  // Show loading while auth is initializing
  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="font-body text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/Home" className="flex items-center gap-2">
              <Camera className="h-6 w-6 text-primary" />
              <span className="font-display text-xl font-semibold text-foreground">Snapzera</span>
            </Link>
            <Button
              onClick={handleCancel}
              variant="ghost"
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Profile
            </Button>
          </div>
        </div>
      </div>

      {/* Edit Profile Content */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-2xl"
        >
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-3xl">Edit Profile</CardTitle>
              <CardDescription className="mt-2 font-body">
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* First Name */}
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="font-body text-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      First Name
                    </div>
                  </Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="Enter your first name"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (errors.firstName) {
                        setErrors({ ...errors, firstName: undefined });
                      }
                    }}
                    className={`bg-card border-border text-foreground placeholder:text-muted-foreground ${
                      errors.firstName ? 'border-destructive' : ''
                    }`}
                    disabled={isSubmitting}
                  />
                  {errors.firstName && (
                    <p className="text-sm text-destructive font-body">{errors.firstName}</p>
                  )}
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="font-body text-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Last Name
                    </div>
                  </Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Enter your last name"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (errors.lastName) {
                        setErrors({ ...errors, lastName: undefined });
                      }
                    }}
                    className={`bg-card border-border text-foreground placeholder:text-muted-foreground ${
                      errors.lastName ? 'border-destructive' : ''
                    }`}
                    disabled={isSubmitting}
                  />
                  {errors.lastName && (
                    <p className="text-sm text-destructive font-body">{errors.lastName}</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isSubmitting}
                    className="font-body"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90 gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default EditProfile;
