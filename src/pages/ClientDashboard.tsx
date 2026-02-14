import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MapPin, MessageCircle, Star, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import photographer1 from "@/assets/photographer-1.jpg";
import photographer2 from "@/assets/photographer-2.jpg";
import photographer3 from "@/assets/photographer-3.jpg";

const mockBookings = [
  {
    id: "1",
    photographer: "Arjun Mehta",
    photographerId: "arjun-mehta",
    avatar: photographer1,
    event: "Wedding Photography",
    date: "Mar 15, 2026",
    time: "10:00 AM – 6:00 PM",
    status: "confirmed" as const,
    price: "₹85,000",
    location: "Mumbai, Maharashtra",
  },
  {
    id: "2",
    photographer: "Priya Sharma",
    photographerId: "priya-sharma",
    avatar: photographer2,
    event: "Corporate Headshots",
    date: "Feb 28, 2026",
    time: "2:00 PM – 5:00 PM",
    status: "pending" as const,
    price: "₹25,000",
    location: "Delhi NCR",
  },
  {
    id: "3",
    photographer: "Rohan Iyer",
    photographerId: "rohan-iyer",
    avatar: photographer3,
    event: "Product Shoot",
    date: "Jan 10, 2026",
    time: "9:00 AM – 12:00 PM",
    status: "completed" as const,
    price: "₹45,000",
    location: "Bangalore, Karnataka",
  },
];

const statusStyles = {
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  completed: "bg-primary/10 text-primary border-primary/20",
};

const Bookings = () => {
  const [tab, setTab] = useState<"all" | "upcoming" | "completed">("all");

  const filtered =
    tab === "all"
      ? mockBookings
      : tab === "upcoming"
      ? mockBookings.filter((b) => b.status !== "completed")
      : mockBookings.filter((b) => b.status === "completed");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl font-bold text-foreground">My Bookings</h1>
            <p className="mt-1 font-body text-sm text-muted-foreground">
              {mockBookings.length} total · {mockBookings.filter((b) => b.status === "pending").length} pending
            </p>
          </motion.div>

          {/* Tabs */}
          <div className="mt-6 flex items-center gap-1 border-b border-border">
            {(["all", "upcoming", "completed"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 pb-3 font-body text-sm font-medium capitalize transition-colors ${
                  tab === t ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Booking cards */}
          <div className="mt-6 space-y-4">
            {filtered.map((booking) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20"
              >
                <div className="flex gap-4">
                  <Link to={`/photographer/${booking.photographerId}`}>
                    <img
                      src={booking.avatar}
                      alt={booking.photographer}
                      className="h-12 w-12 rounded-full object-cover ring-2 ring-border"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-body text-sm font-semibold text-foreground">{booking.event}</h3>
                        <Link
                          to={`/photographer/${booking.photographerId}`}
                          className="font-body text-xs text-muted-foreground hover:text-primary"
                        >
                          with {booking.photographer}
                        </Link>
                      </div>
                      <Badge variant="outline" className={`font-body text-xs capitalize shrink-0 ${statusStyles[booking.status]}`}>
                        {booking.status}
                      </Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {booking.date}
                      </span>
                      <span className="font-body">{booking.time}</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {booking.location}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-display text-lg font-bold text-foreground">{booking.price}</span>
                      <div className="flex gap-2">
                        <Link to={`/messages?chat=${booking.photographerId}`}>
                          <Button size="sm" variant="outline" className="border-border font-body text-xs text-foreground">
                            <MessageCircle className="mr-1 h-3 w-3" /> Message
                          </Button>
                        </Link>
                        {booking.status === "completed" && (
                          <Button size="sm" variant="outline" className="border-border font-body text-xs text-foreground">
                            <Star className="mr-1 h-3 w-3" /> Review
                          </Button>
                        )}
                        {booking.status === "pending" && (
                          <Button size="sm" className="bg-gradient-warm font-body text-xs text-primary-foreground">
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <Calendar className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-3 font-body text-muted-foreground">No bookings found</p>
              <Link to="/browse">
                <Button className="mt-4 bg-gradient-warm font-body text-sm text-primary-foreground">
                  Find Photographers
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Bookings;
