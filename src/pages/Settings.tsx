import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import {
  Camera,
  User,
  Mail,
  Phone,
  FileText,
  Lock,
  Bell,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Save,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/auth.service";
import { UpdateProfileRequest, ChangePasswordRequest } from "@/types/auth.types";
import PageMeta from "@/components/PageMeta";

const Settings = () => {
  const { user, isAuthenticated, isInitializing, getUserProfile, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  // Profile fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  // Password fields
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Notification preferences (persisted to localStorage)
  const [notifBooking, setNotifBooking] = useState(() =>
    localStorage.getItem('notif_booking') !== 'false'
  );
  const [notifMessages, setNotifMessages] = useState(() =>
    localStorage.getItem('notif_messages') !== 'false'
  );
  const [notifFeedActivity, setNotifFeedActivity] = useState(() =>
    localStorage.getItem('notif_feed_activity') !== 'false'
  );
  const [notifMarketing, setNotifMarketing] = useState(() =>
    localStorage.getItem('notif_marketing') === 'true'
  );

  const handleSaveNotifications = () => {
    localStorage.setItem('notif_booking', String(notifBooking));
    localStorage.setItem('notif_messages', String(notifMessages));
    localStorage.setItem('notif_feed_activity', String(notifFeedActivity));
    localStorage.setItem('notif_marketing', String(notifMarketing));
    toast({ title: 'Preferences saved', description: 'Your notification settings have been updated.' });
  };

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

  // Load profile data
  useEffect(() => {
    const loadProfile = async () => {
      if (!isAuthenticated || !user) {
        return;
      }

      try {
        const profile = await getUserProfile();
        setFirstName(profile.firstName);
        setLastName(profile.lastName);
        setPhone(profile.phone || "");
        setBio(profile.bio || "");
      } catch (error: any) {
        console.error("Failed to load profile:", error);
        toast({
          title: "Error",
          description: "Failed to load settings",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [getUserProfile, isAuthenticated, user, toast]);

  const handleSaveProfile = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      toast({
        title: "Validation Error",
        description: "First name and last name are required",
        variant: "destructive",
      });
      return;
    }

    if (firstName.trim().length < 2 || firstName.trim().length > 50) {
      toast({
        title: "Validation Error",
        description: "First name must be between 2 and 50 characters",
        variant: "destructive",
      });
      return;
    }

    if (lastName.trim().length < 2 || lastName.trim().length > 50) {
      toast({
        title: "Validation Error",
        description: "Last name must be between 2 and 50 characters",
        variant: "destructive",
      });
      return;
    }

    setIsSavingProfile(true);

    try {
      const updateData: UpdateProfileRequest = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
        bio: bio.trim() || undefined,
      };

      await authService.updateProfile(updateData);

      toast({
        title: "Profile Updated",
        description: "Your profile settings have been saved successfully.",
      });
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast({
        title: "Validation Error",
        description: "All password fields are required",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: "Validation Error",
        description: "New password must be at least 8 characters long",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Validation Error",
        description: "New password and confirm password must match",
        variant: "destructive",
      });
      return;
    }

    setIsChangingPassword(true);

    try {
      const changePasswordData: ChangePasswordRequest = {
        oldPassword,
        newPassword,
        confirmPassword,
      };

      await authService.changePassword(changePasswordData);

      toast({
        title: "Password Changed",
        description: "Your password has been updated successfully.",
      });

      // Clear password fields
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      console.error("Failed to change password:", error);
      toast({
        title: "Error",
        description: error.response?.data || "Failed to change password",
        variant: "destructive",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setIsDeactivating(true);

    try {
      await authService.deactivateAccount();

      toast({
        title: "Account Deactivated",
        description: "Your account has been deactivated successfully.",
      });

      // Use auth context's signOut to properly clear state & redirect
      signOut();
    } catch (error: any) {
      console.error("Failed to deactivate account:", error);
      toast({
        title: "Error",
        description: error.response?.data || "Failed to deactivate account",
        variant: "destructive",
      });
      setIsDeactivating(false);
    }
  };

  // Show loading while auth is initializing or profile is loading
  if (isInitializing || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="font-body text-muted-foreground">Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="Settings" description="Manage your account settings and preferences." />
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/Home" className="flex items-center gap-2">
              <Camera className="h-6 w-6 text-primary" />
              <span className="font-display text-xl font-semibold text-foreground">SnapzEra</span>
            </Link>
            <Button
              onClick={() => navigate('/profile')}
              variant="ghost"
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Profile
            </Button>
          </div>
        </div>
      </div>

      {/* Settings Content */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-4xl space-y-8"
        >
          {/* Page Header */}
          <div>
            <h1 className="font-display text-4xl font-bold text-foreground">Settings</h1>
            <p className="mt-2 font-body text-muted-foreground">
              Manage your account settings and preferences
            </p>
          </div>

          {/* Profile Settings Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display text-2xl">
                <User className="h-5 w-5" />
                Profile Settings
              </CardTitle>
              <CardDescription className="font-body">
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                {/* First Name */}
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="font-body">
                    First Name *
                  </Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Enter your first name"
                    className="font-body"
                  />
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="font-body">
                    Last Name *
                  </Label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Enter your last name"
                    className="font-body"
                  />
                </div>

                {/* Email (read-only) */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-body">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </div>
                  </Label>
                  <Input
                    id="email"
                    value={user?.email || ""}
                    disabled
                    className="font-body bg-muted"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="font-body">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </div>
                  </Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="font-body"
                  />
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio" className="font-body">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Bio
                  </div>
                </Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  maxLength={500}
                  className="font-body resize-none"
                />
                <p className="text-sm text-muted-foreground font-body">
                  {bio.length}/500 characters
                </p>
              </div>

              <Button
                onClick={handleSaveProfile}
                disabled={isSavingProfile}
                className="bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90 gap-2"
              >
                {isSavingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Profile
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Security Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display text-2xl">
                <Lock className="h-5 w-5" />
                Security
              </CardTitle>
              <CardDescription className="font-body">
                Update your password and security settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {/* Old Password */}
                <div className="space-y-2">
                  <Label htmlFor="oldPassword" className="font-body">
                    Current Password *
                  </Label>
                  <Input
                    id="oldPassword"
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="font-body"
                  />
                </div>

                {/* New Password */}
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="font-body">
                    New Password *
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter your new password (min 8 characters)"
                    className="font-body"
                  />
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="font-body">
                    Confirm New Password *
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your new password"
                    className="font-body"
                  />
                </div>
              </div>

              <Button
                onClick={handleChangePassword}
                disabled={isChangingPassword}
                variant="outline"
                className="font-body gap-2"
              >
                {isChangingPassword ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Changing Password...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    Change Password
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Notifications Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display text-2xl">
                <Bell className="h-5 w-5" />
                Notifications
              </CardTitle>
              <CardDescription className="font-body">
                Choose which notifications you receive.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Booking updates', description: 'Confirmations, cancellations, and payment alerts', state: notifBooking, set: setNotifBooking },
                { label: 'New messages', description: 'When you receive a message from a photographer or client', state: notifMessages, set: setNotifMessages },
                { label: 'Feed activity', description: 'Likes and comments on your posts and reels', state: notifFeedActivity, set: setNotifFeedActivity },
                { label: 'Marketing & tips', description: 'Product updates, photography tips, and special offers', state: notifMarketing, set: setNotifMarketing },
              ].map(({ label, description, state, set }) => (
                <div key={label} className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/30 p-4">
                  <div>
                    <p className="font-body text-sm font-semibold text-foreground">{label}</p>
                    <p className="font-body text-xs text-muted-foreground mt-0.5">{description}</p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={state}
                    onClick={() => set(!state)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${state ? 'bg-primary' : 'bg-input'}`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform ${state ? 'translate-x-5' : 'translate-x-0'}`}
                    />
                  </button>
                </div>
              ))}
              <Button onClick={handleSaveNotifications} className="font-body">
                <Save className="h-4 w-4 mr-2" />
                Save Preferences
              </Button>
            </CardContent>
          </Card>

          {/* Account Management Section */}
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display text-2xl text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Danger Zone
              </CardTitle>
              <CardDescription className="font-body">
                Irreversible account actions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
                <h4 className="font-body font-semibold text-foreground mb-2">
                  Deactivate Account
                </h4>
                <p className="font-body text-sm text-muted-foreground mb-4">
                  Deactivating your account will prevent you from signing in. Your data will be preserved.
                </p>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      className="font-body"
                      disabled={isDeactivating}
                    >
                      {isDeactivating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Deactivating...
                        </>
                      ) : (
                        "Deactivate Account"
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display">
                        Are you absolutely sure?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="font-body">
                        This will deactivate your account. You will no longer be able to sign in.
                        Your data will be preserved but your account will be marked as inactive.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="font-body">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeactivateAccount}
                        className="bg-destructive hover:bg-destructive/90 font-body"
                      >
                        Yes, Deactivate My Account
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;
