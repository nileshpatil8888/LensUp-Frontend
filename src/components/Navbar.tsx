import { Link, useLocation } from "react-router-dom";
import { Camera, Menu, X, User, LogOut, Eye, MessageCircle } from "lucide-react";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ShutterToggle from "@/components/ShutterToggle";
import NotificationBell from "@/components/NotificationBell";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";
import { useMyProfile } from "@/hooks/useProfile";
import messagingService from "@/services/messaging.service";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, isInitializing, logout, isLoading } = useAuth();

  const isPhotographer = user?.role === UserRole.PHOTOGRAPHER;

  const links = useMemo(() => {
    const base = [
      { to: "/", label: "Home" },
      { to: "/feed", label: "Feed" },
      { to: "/reels", label: "Reels" },
      { to: "/browse", label: "Find Photographers" },
    ];

    // Photographers get a single Dashboard link; clients get Bookings
    if (isPhotographer) {
      base.push({ to: "/photographer-dashboard", label: "Dashboard" });
    } else {
      base.push({ to: "/bookings", label: "Bookings" });
    }

    base.push({ to: "/messages", label: "Messages" });

    return base;
  }, [isPhotographer]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const { data: myProfile } = useMyProfile();
  const avatarUrl = myProfile?.avatarUrl;

  const { data: unreadMessages = 0 } = useQuery({
    queryKey: ['unread-messages'],
    queryFn: () => messagingService.getUnreadCount(),
    refetchInterval: 30_000,
    enabled: isAuthenticated && !!user,
  });

  return <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Camera className="h-6 w-6 text-primary" />
          <span className="font-display tracking-tight text-foreground text-2xl font-extrabold text-justify">
            Snapzera
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-6 lg:flex">
          {links.map((link) => {
              const linkPath = link.to.split("?")[0];
              const isActive = location.pathname === linkPath || location.pathname === link.to;
              return (
                <Link key={link.to} to={link.to} className={`relative font-body text-sm tracking-wide transition-colors hover:text-primary ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                  {link.label}
                  {link.to === "/messages" && unreadMessages > 0 && (
                    <span className="absolute -top-2 -right-3 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {unreadMessages > 99 ? "99+" : unreadMessages}
                    </span>
                  )}
                </Link>
              );
            })}
          <ShutterToggle />
          
          {/* Notification Bell */}
          {isAuthenticated && user && <NotificationBell />}
          
          {/* Auth Section — Profile Photo Dropdown */}
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full ring-2 ring-transparent hover:ring-amber-500/30 transition-all">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={avatarUrl || undefined} className="object-cover" />
                    <AvatarFallback className="bg-gradient-to-br from-amber-700/80 to-amber-900 text-amber-100 font-display font-medium text-sm">
                      {getInitials(user.firstName, user.lastName)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="font-body text-sm font-medium leading-none">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="font-body text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                    <p className="font-body text-xs leading-none text-muted-foreground mt-1">
                      Role: <span className="font-medium text-amber-500">{user.role}</span>
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="cursor-pointer font-body">
                    <Eye className="mr-2 h-4 w-4" />
                    <span>View Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  disabled={isLoading}
                  className="cursor-pointer font-body text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{isLoading ? "Logging out..." : "Logout"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/signin">
                <Button variant="ghost" size="sm" className="font-body text-sm text-muted-foreground hover:text-foreground">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="bg-gradient-warm font-body text-sm font-medium text-primary-foreground hover:opacity-90">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="text-foreground lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && <div className="border-t border-border bg-background px-6 py-4 lg:hidden">
          {links.map((link) => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="relative block py-3 font-body text-sm text-muted-foreground hover:text-primary">
              {link.label}
              {link.to === "/messages" && unreadMessages > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                  {unreadMessages > 99 ? "99+" : unreadMessages}
                </span>
              )}
            </Link>)}
          
          {/* Mobile Auth Section */}
          {isAuthenticated && user ? (
            <div className="mt-4 space-y-2">
              {/* Notification Bell for mobile */}
              <div className="flex items-center gap-2 pb-2">
                <NotificationBell />
              </div>
              <div className="rounded-lg border border-border bg-card p-3 flex items-center gap-3">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={avatarUrl || undefined} className="object-cover" />
                  <AvatarFallback className="bg-gradient-to-br from-amber-700/80 to-amber-900 text-amber-100 font-display text-xs">
                    {getInitials(user.firstName, user.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-body text-sm font-medium truncate">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="font-body text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              </div>
              <Link to="/profile" onClick={() => setOpen(false)}>
                <Button variant="outline" size="sm" className="w-full border-border font-body text-sm">
                  <Eye className="mr-2 h-4 w-4" />
                  View Profile
                </Button>
              </Link>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground font-body text-sm"
                onClick={() => {
                  setOpen(false);
                  handleLogout();
                }}
                disabled={isLoading}
              >
                <LogOut className="mr-2 h-4 w-4" />
                {isLoading ? "Logging out..." : "Logout"}
              </Button>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-2">
              <Link to="/signin" onClick={() => setOpen(false)}>
                <Button variant="outline" size="sm" className="w-full border-border font-body text-sm text-foreground">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup" onClick={() => setOpen(false)}>
                <Button size="sm" className="w-full bg-gradient-warm font-body text-sm font-medium text-primary-foreground">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>}
    </nav>;
};

export default Navbar;