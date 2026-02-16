import { Link, useLocation } from "react-router-dom";
import { Camera, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import ShutterToggle from "@/components/ShutterToggle";
const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const links = [{
    to: "/",
    label: "Home"
  }, {
    to: "/feed",
    label: "Feed"
  }, {
    to: "/reels",
    label: "Reels"
  }, {
    to: "/browse",
    label: "Find Photographers"
  }, {
    to: "/bookings",
    label: "Bookings"
  }, {
    to: "/messages",
    label: "Messages"
  }];
  return <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container h-16 flex items-center justify-between">
        <Link to="/Home" className="flex items-center gap-2">
          <Camera className="h-6 w-6 text-primary" />
          <span className="font-display tracking-tight text-foreground text-2xl font-extrabold text-justify">
            Snapzera
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-6 lg:flex">
          {links.map((link) => <Link key={link.to} to={link.to} className={`font-body text-sm tracking-wide transition-colors hover:text-primary ${location.pathname === link.to ? "text-primary" : "text-muted-foreground"}`}>
              {link.label}
            </Link>)}
          <ShutterToggle />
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
          {links.map((link) => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="block py-3 font-body text-sm text-muted-foreground hover:text-primary">
              {link.label}
            </Link>)}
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
        </div>}
    </nav>;};
export default Navbar;