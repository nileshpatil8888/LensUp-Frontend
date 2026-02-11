import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Calendar, Star, Clock, MapPin, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const mockBookings = [
  {
    id: "1",
    photographer: "Sofia Chen",
    event: "Wedding Photography",
    date: "Mar 15, 2026",
    status: "confirmed" as const,
    price: "$650",
    location: "New York, NY",
  },
  {
    id: "2",
    photographer: "James Hartwell",
    event: "Corporate Headshots",
    date: "Feb 28, 2026",
    status: "pending" as const,
    price: "$400",
    location: "Los Angeles, CA",
  },
  {
    id: "3",
    photographer: "Mei Tanaka",
    event: "Product Shoot",
    date: "Jan 10, 2026",
    status: "completed" as const,
    price: "$550",
    location: "San Francisco, CA",
  },
];

const statusStyles = {
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  completed: "bg-primary/10 text-primary border-primary/20",
};

const ClientDashboard = () => {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const upcoming = mockBookings.filter((b) => b.status !== "completed");
  const past = mockBookings.filter((b) => b.status === "completed");
  const displayed = tab === "upcoming" ? upcoming : past;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Welcome back, <span className="text-gradient">Alex</span>
            </h1>
            <p className="mt-2 font-body text-muted-foreground">Manage your bookings and find new photographers.</p>
          </motion.div>

          {/* Quick actions */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Search, label: "Find Photographers", desc: "Browse by location & specialty", to: "/browse" },
              { icon: Calendar, label: "My Bookings", desc: `${mockBookings.length} total bookings`, to: "#" },
              { icon: Star, label: "My Reviews", desc: "1 review pending", to: "#" },
            ].map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className="group flex items-center gap-4 rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-glow"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-warm">
                  <action.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-body text-sm font-medium text-foreground">{action.label}</h3>
                  <p className="font-body text-xs text-muted-foreground">{action.desc}</p>
                </div>
                <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </div>

          {/* Bookings */}
          <div className="mt-10">
            <div className="flex items-center gap-4 border-b border-border">
              {(["upcoming", "past"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`pb-3 font-body text-sm font-medium capitalize transition-colors ${
                    tab === t ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t} ({t === "upcoming" ? upcoming.length : past.length})
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              {displayed.map((booking) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <h3 className="font-body text-sm font-medium text-foreground">{booking.event}</h3>
                    <p className="font-body text-xs text-muted-foreground">with {booking.photographer}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {booking.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {booking.location}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className={`font-body text-xs capitalize ${statusStyles[booking.status]}`}>
                      {booking.status}
                    </Badge>
                    <span className="font-display text-sm font-semibold text-foreground">{booking.price}</span>
                    {booking.status === "completed" && (
                      <Button size="sm" variant="outline" className="border-border font-body text-xs text-foreground hover:bg-secondary">
                        Leave Review
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ClientDashboard;
