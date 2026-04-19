import { Link, useLocation } from "react-router-dom";
import { Home, Search, Film, MessageCircle, CalendarCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";
import { cn } from "@/lib/utils";

/**
 * MobileNav — fixed bottom navigation bar visible only on small screens (< md).
 * Five tabs: Home, Browse, Reels, Messages, Dashboard.
 */
const NAV_ITEMS = [
  { label: "Home",    href: "/Home",    icon: Home },
  { label: "Browse",  href: "/browse",  icon: Search },
  { label: "Reels",   href: "/reels",   icon: Film },
  { label: "Messages",href: "/messages",icon: MessageCircle },
];

export default function MobileNav() {
  const { pathname } = useLocation();
  const { isAuthenticated, user } = useAuth();

  // Determine the dashboard tab target based on role
  const dashboardHref =
    user?.role === UserRole.PHOTOGRAPHER ? "/photographer-dashboard" : "/bookings";
  const dashboardLabel = user?.role === UserRole.PHOTOGRAPHER ? "Dashboard" : "Bookings";

  const items = [
    ...NAV_ITEMS,
    { label: dashboardLabel, href: dashboardHref, icon: CalendarCheck },
  ];

  // Hide on auth pages and legal pages where the nav would be confusing
  const hideOn = ["/signin", "/signup", "/forgot-password", "/reset-password", "/access-denied"];
  if (hideOn.includes(pathname)) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="grid h-16" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== "/Home" && pathname.startsWith(href));
          // Skip auth-required tabs for unauthenticated users
          const requiresAuth = ["/messages", "/bookings", "/photographer-dashboard"].includes(href);
          if (requiresAuth && !isAuthenticated) return null;

          return (
            <Link
              key={href}
              to={href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", active && "fill-primary/10")} />
              <span className="font-body text-[10px] leading-none">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
