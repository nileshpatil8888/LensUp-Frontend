import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera, Eye, Users, TrendingUp, Calendar, CheckCircle, XCircle,
  Clock, Upload, Plus, Image, Video, IndianRupee, MapPin, Phone, Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import photographer1 from "@/assets/photographer-1.jpg";
import categoryWedding from "@/assets/category-wedding.jpg";
import categoryFashion from "@/assets/category-fashion.jpg";
import categoryCorporate from "@/assets/category-corporate.jpg";
import categoryFood from "@/assets/category-food.jpg";

type Tab = "overview" | "profile" | "portfolio" | "bookings" | "calendar" | "analytics";

const stats = [
  { icon: Eye, label: "Profile Views", value: "3,847", change: "+22%" },
  { icon: Users, label: "Leads", value: "68", change: "+15%" },
  { icon: TrendingUp, label: "Bookings", value: "24", change: "+8" },
  { icon: IndianRupee, label: "Revenue", value: "₹4,20,000", change: "+28%" },
];

const mockBookingRequests = [
  { id: "1", client: "Rahul Kapoor", event: "Wedding", date: "Mar 15, 2026", budget: "₹80,000–₹1,20,000", status: "pending" as const, message: "Looking for candid wedding photography for 500+ guests at a Jaipur palace." },
  { id: "2", client: "Sneha Patel", event: "Corporate Event", date: "Apr 2, 2026", budget: "₹30,000–₹50,000", status: "pending" as const, message: "Need headshots for 30 team members at our Gurgaon office." },
  { id: "3", client: "Aditya Verma", event: "Pre-Wedding Shoot", date: "Feb 20, 2026", budget: "₹60,000–₹90,000", status: "accepted" as const, message: "Destination pre-wedding in Udaipur with drone shots." },
];

const portfolioItems = [
  { src: categoryWedding, type: "image" as const, title: "Rajasthani Wedding" },
  { src: categoryFashion, type: "image" as const, title: "Pre-Wedding Udaipur" },
  { src: categoryCorporate, type: "image" as const, title: "Corporate Headshots" },
  { src: categoryFood, type: "image" as const, title: "Restaurant Campaign" },
];

const services = [
  { name: "Wedding Photography", price: "₹50,000–₹1,50,000", duration: "Full day" },
  { name: "Pre-Wedding Shoot", price: "₹25,000–₹75,000", duration: "Half day" },
  { name: "Corporate Events", price: "₹20,000–₹60,000", duration: "3-5 hours" },
  { name: "Portrait Session", price: "₹10,000–₹30,000", duration: "1-2 hours" },
];

const calendarDays = Array.from({ length: 28 }, (_, i) => ({
  day: i + 1,
  available: ![3, 7, 12, 15, 22].includes(i + 1),
  booked: [5, 10, 18, 25].includes(i + 1),
}));

const PhotographerDashboard = () => {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "profile", label: "Profile" },
    { id: "portfolio", label: "Portfolio" },
    { id: "bookings", label: "Bookings" },
    { id: "calendar", label: "Calendar" },
    { id: "analytics", label: "Analytics" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
            <img src={photographer1} alt="Profile" className="h-14 w-14 rounded-full object-cover border-2 border-primary" />
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">Arjun Mehta</h1>
              <p className="font-body text-sm text-muted-foreground">Wedding & Pre-Wedding Photographer</p>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="mt-8 flex gap-1 overflow-x-auto border-b border-border">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`whitespace-nowrap px-4 pb-3 font-body text-sm font-medium transition-colors ${
                  activeTab === t.id
                    ? "border-b-2 border-primary text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {/* OVERVIEW */}
            {activeTab === "overview" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {stats.map((s) => (
                    <div key={s.label} className="rounded-lg border border-border bg-card p-5">
                      <div className="flex items-center justify-between">
                        <s.icon className="h-5 w-5 text-primary" />
                        <span className="font-body text-xs text-green-400">{s.change}</span>
                      </div>
                      <p className="mt-3 font-display text-2xl font-bold text-foreground">{s.value}</p>
                      <p className="font-body text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-foreground">Recent Booking Requests</h2>
                  <div className="mt-4 space-y-3">
                    {mockBookingRequests.slice(0, 2).map((b) => (
                      <div key={b.id} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-body text-sm font-medium text-foreground">{b.client} — {b.event}</p>
                          <p className="font-body text-xs text-muted-foreground">{b.date} · {b.budget}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-gradient-warm font-body text-xs text-primary-foreground">
                            <CheckCircle className="mr-1 h-3 w-3" /> Accept
                          </Button>
                          <Button size="sm" variant="outline" className="border-border font-body text-xs text-foreground">
                            <XCircle className="mr-1 h-3 w-3" /> Decline
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* PROFILE */}
            {activeTab === "profile" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl space-y-6">
                <div className="flex items-center gap-5">
                  <img src={photographer1} alt="Avatar" className="h-20 w-20 rounded-full object-cover border-2 border-border" />
                  <Button variant="outline" size="sm" className="border-border font-body text-xs text-foreground">
                    <Upload className="mr-1 h-3 w-3" /> Change Photo
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="font-body text-foreground">Full Name</Label>
                    <Input defaultValue="Arjun Mehta" className="bg-card border-border text-foreground" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-body text-foreground">Specialty</Label>
                    <Input defaultValue="Wedding & Pre-Wedding" className="bg-card border-border text-foreground" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-body text-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Phone</Label>
                    <Input defaultValue="+91 98765 43210" className="bg-card border-border text-foreground" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-body text-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> Email</Label>
                    <Input defaultValue="arjun@snapzera.in" className="bg-card border-border text-foreground" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label className="font-body text-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Location</Label>
                    <Input defaultValue="Mumbai, Maharashtra" className="bg-card border-border text-foreground" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="font-body text-foreground">Bio</Label>
                  <Textarea
                    defaultValue="Award-winning wedding photographer specializing in candid moments, Sangeet, and destination weddings across India."
                    rows={4}
                    className="bg-card border-border text-foreground"
                  />
                </div>

                {/* Services & Pricing */}
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-foreground">Services & Pricing</h3>
                    <Button size="sm" variant="outline" className="border-border font-body text-xs text-foreground">
                      <Plus className="mr-1 h-3 w-3" /> Add Service
                    </Button>
                  </div>
                  <div className="mt-4 space-y-2">
                    {services.map((s) => (
                      <div key={s.name} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                        <div>
                          <p className="font-body text-sm font-medium text-foreground">{s.name}</p>
                          <p className="font-body text-xs text-muted-foreground">{s.duration}</p>
                        </div>
                        <span className="font-display text-sm font-semibold text-primary">{s.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button className="bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90">
                  Save Changes
                </Button>
              </motion.div>
            )}

            {/* PORTFOLIO */}
            {activeTab === "portfolio" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-foreground">My Portfolio</h2>
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-gradient-warm font-body text-xs text-primary-foreground">
                      <Image className="mr-1 h-3 w-3" /> Upload Photos
                    </Button>
                    <Button size="sm" variant="outline" className="border-border font-body text-xs text-foreground">
                      <Video className="mr-1 h-3 w-3" /> Upload Video
                    </Button>
                  </div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {portfolioItems.map((item) => (
                    <div key={item.title} className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border">
                      <img src={item.src} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                      <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 transition-opacity group-hover:opacity-100">
                        <p className="font-body text-sm font-medium text-foreground">{item.title}</p>
                      </div>
                    </div>
                  ))}
                  <div className="flex aspect-[4/3] items-center justify-center rounded-lg border-2 border-dashed border-border bg-card/50 text-muted-foreground hover:border-primary/30 hover:text-primary transition-colors cursor-pointer">
                    <div className="text-center">
                      <Plus className="mx-auto h-8 w-8" />
                      <p className="mt-2 font-body text-sm">Add More</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* BOOKINGS */}
            {activeTab === "bookings" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {mockBookingRequests.map((b) => (
                  <div key={b.id} className="rounded-lg border border-border bg-card p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-body text-sm font-medium text-foreground">{b.client}</h3>
                          <Badge
                            variant="outline"
                            className={`font-body text-xs capitalize ${
                              b.status === "accepted"
                                ? "bg-green-500/10 text-green-400 border-green-500/20"
                                : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                            }`}
                          >
                            {b.status}
                          </Badge>
                        </div>
                        <p className="font-body text-xs text-muted-foreground">{b.event} · {b.date}</p>
                        <p className="font-body text-xs text-muted-foreground">Budget: {b.budget}</p>
                        <p className="mt-2 font-body text-sm text-muted-foreground">"{b.message}"</p>
                      </div>
                      {b.status === "pending" && (
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-gradient-warm font-body text-xs text-primary-foreground">
                            <CheckCircle className="mr-1 h-3 w-3" /> Accept
                          </Button>
                          <Button size="sm" variant="outline" className="border-border font-body text-xs text-foreground">
                            <XCircle className="mr-1 h-3 w-3" /> Decline
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* CALENDAR */}
            {activeTab === "calendar" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-foreground">March 2026</h2>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 rounded-full bg-green-500" />
                      <span className="font-body text-xs text-muted-foreground">Available</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 rounded-full bg-primary" />
                      <span className="font-body text-xs text-muted-foreground">Booked</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 rounded-full bg-muted" />
                      <span className="font-body text-xs text-muted-foreground">Unavailable</span>
                    </div>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-7 gap-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d} className="pb-2 text-center font-body text-xs font-medium text-muted-foreground">{d}</div>
                  ))}
                  {calendarDays.map((d) => (
                    <button
                      key={d.day}
                      className={`aspect-square rounded-lg border text-center font-body text-sm transition-colors ${
                        d.booked
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : d.available
                          ? "border-border bg-card text-foreground hover:border-green-500/50 hover:bg-green-500/10"
                          : "border-border bg-muted/30 text-muted-foreground"
                      }`}
                    >
                      {d.day}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ANALYTICS */}
            {activeTab === "analytics" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {stats.map((s) => (
                    <div key={s.label} className="rounded-lg border border-border bg-card p-5">
                      <div className="flex items-center justify-between">
                        <s.icon className="h-5 w-5 text-primary" />
                        <span className="font-body text-xs text-green-400">{s.change}</span>
                      </div>
                      <p className="mt-3 font-display text-2xl font-bold text-foreground">{s.value}</p>
                      <p className="font-body text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-border bg-card p-6">
                  <h3 className="font-display text-lg font-semibold text-foreground">Monthly Insights</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-body text-sm text-muted-foreground">Booking Rate</span>
                        <span className="font-body text-sm font-medium text-foreground">72%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-[72%] rounded-full bg-gradient-warm" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-body text-sm text-muted-foreground">Response Time</span>
                        <span className="font-body text-sm font-medium text-foreground">2.4 hrs</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-[85%] rounded-full bg-gradient-warm" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PhotographerDashboard;
