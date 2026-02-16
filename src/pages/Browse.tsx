import { useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, SlidersHorizontal, X, Navigation } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotographerCard from "@/components/PhotographerCard";
import { photographers } from "@/data/photographers";
import { useGeolocation, getDistanceKm } from "@/hooks/useGeolocation";

const specialties = ["All", "Wedding", "Pre-Wedding", "Portrait", "Fashion", "Corporate", "Food", "Product", "Lifestyle", "Sangeet", "Haldi", "Mehendi"];
const locations = ["All Locations", "Mumbai, Maharashtra", "Delhi NCR", "Bangalore, Karnataka", "Hyderabad, Telangana", "Chennai, Tamil Nadu", "Kolkata, West Bengal", "Jaipur, Rajasthan", "Pune, Maharashtra", "Goa"];
const budgetRanges = [
  { label: "Any Budget", value: "all" },
  { label: "Under ₹15,000", value: "0-15000" },
  { label: "₹15,000 – ₹50,000", value: "15000-50000" },
  { label: "₹50,000 – ₹1,00,000", value: "50000-100000" },
  { label: "₹1,00,000+", value: "100000-plus" },
];
const eventTypes = ["Any Event", "Wedding", "Pre-Wedding", "Sangeet", "Haldi", "Mehendi", "Reception", "Engagement", "Portrait", "Corporate", "Food", "Product", "Birthday", "Baby Shower", "Maternity"];

const Browse = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("All Locations");
  const [budgetFilter, setBudgetFilter] = useState("all");
  const [eventFilter, setEventFilter] = useState("Any Event");
  const [showFilters, setShowFilters] = useState(false);
  const geo = useGeolocation();

  const getBudgetRange = (value: string) => {
    if (value === "0-15000") return { min: 0, max: 15000 };
    if (value === "15000-50000") return { min: 15000, max: 50000 };
    if (value === "50000-100000") return { min: 50000, max: 100000 };
    if (value === "100000-plus") return { min: 100000, max: null as number | null };
    return null;
  };

  const nearbyPhotographers = geo.lat && geo.lng
    ? photographers
        .map((p) => ({ ...p, distance: getDistanceKm(geo.lat!, geo.lng!, p.lat, p.lng) }))
        .filter((p) => p.distance <= 100)
        .sort((a, b) => a.distance - b.distance)
    : [];

  const filtered = photographers.filter((p) => {
    const matchesCategory = activeFilter === "All" || p.categories.includes(activeFilter);
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());
    const matchesLocation = locationFilter === "All Locations" || p.location === locationFilter;
    const matchesEvent = eventFilter === "Any Event" || p.categories.includes(eventFilter);
    const budget = getBudgetRange(budgetFilter);
    const matchesBudget = !budget
      ? true
      : budget.max === null
        ? p.priceMax >= budget.min
        : p.priceMin <= budget.max && p.priceMax >= budget.min;
    return matchesCategory && matchesSearch && matchesLocation && matchesEvent && matchesBudget;
  });

  const activeFilterCount = [locationFilter !== "All Locations", budgetFilter !== "all", eventFilter !== "Any Event"].filter(Boolean).length;

  const clearFilters = () => {
    setLocationFilter("All Locations");
    setBudgetFilter("all");
    setEventFilter("Any Event");
    setActiveFilter("All");
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-24 pb-8">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
              Find Your <span className="text-gradient">Photographer</span>
            </h1>
            <p className="mt-3 font-body text-muted-foreground">
              Browse India's finest photographers for weddings, portraits, and every celebration.
            </p>
          </motion.div>

          {/* Search + filter toggle */}
          <div className="mt-8 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name or city…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 font-body bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="border-border font-body text-foreground hover:bg-secondary relative"
            >
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          {/* Advanced filters */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 rounded-lg border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-body text-sm font-medium text-foreground">Advanced Filters</h3>
                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="font-body text-xs text-primary hover:underline flex items-center gap-1">
                    <X className="h-3 w-3" /> Clear all
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <label className="font-body text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> City
                  </label>
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((l) => (
                        <SelectItem key={l} value={l}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="font-body text-xs text-muted-foreground">Event Type</label>
                  <Select value={eventFilter} onValueChange={setEventFilter}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {eventTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="font-body text-xs text-muted-foreground">Budget Range</label>
                  <Select value={budgetFilter} onValueChange={setBudgetFilter}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {budgetRanges.map((b) => (
                        <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </motion.div>
          )}

          {/* Specialty chips */}
          <div className="mt-6 flex flex-wrap gap-2">
            {specialties.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={activeFilter === s ? "default" : "outline"}
                onClick={() => setActiveFilter(s)}
                className={
                  activeFilter === s
                    ? "bg-gradient-warm font-body text-xs text-primary-foreground"
                    : "border-border font-body text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                }
              >
                {s}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Near You section */}
      {nearbyPhotographers.length > 0 && !search && activeFilter === "All" && locationFilter === "All Locations" && (
        <section className="pb-12">
          <div className="container">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-4 flex items-center gap-2">
              <Navigation className="h-5 w-5 text-primary" />
              <h2 className="font-display text-2xl font-bold text-foreground">Near You</h2>
              <span className="rounded-full bg-primary/10 px-3 py-0.5 font-body text-xs text-primary">
                Based on your location
              </span>
            </motion.div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {nearbyPhotographers.map((p) => (
                <div key={p.id} className="relative">
                  <PhotographerCard {...p} />
                  <span className="absolute top-3 right-3 z-10 rounded-full bg-background/90 backdrop-blur-sm px-2.5 py-1 font-body text-xs font-medium text-primary border border-primary/20">
                    {p.distance < 1 ? "< 1 km" : `~${Math.round(p.distance)} km`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {geo.loading && !search && activeFilter === "All" && (
        <section className="pb-8">
          <div className="container">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Navigation className="h-4 w-4 animate-pulse" />
              <span className="font-body text-sm">Detecting your location…</span>
            </div>
          </div>
        </section>
      )}

      {geo.error && !geo.loading && !search && activeFilter === "All" && (
        <section className="pb-8">
          <div className="container">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Navigation className="h-4 w-4" />
              <span className="font-body text-sm">Location unavailable: {geo.error}</span>
            </div>
          </div>
        </section>
      )}

      <section className="pb-24">
        <div className="container">
          <p className="mb-4 font-body text-sm text-muted-foreground">{filtered.length} photographer{filtered.length !== 1 ? "s" : ""} found</p>
          {filtered.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <PhotographerCard key={p.id} {...p} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="font-body text-muted-foreground">No photographers found. Try adjusting your filters.</p>
              <Button onClick={clearFilters} variant="outline" className="mt-4 border-border font-body text-foreground">
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Browse;
