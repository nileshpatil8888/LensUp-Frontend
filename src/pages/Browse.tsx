import { useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotographerCard from "@/components/PhotographerCard";
import { photographers } from "@/data/photographers";

const specialties = ["All", "Wedding", "Portrait", "Fashion", "Corporate", "Food", "Product", "Lifestyle", "Editorial"];
const locations = ["All Locations", "New York, NY", "Los Angeles, CA", "San Francisco, CA", "Chicago, IL", "Miami, FL"];
const budgetRanges = [
  { label: "Any Budget", value: "all" },
  { label: "Under $300", value: "0-300" },
  { label: "$300 – $500", value: "300-500" },
  { label: "$500 – $800", value: "500-800" },
  { label: "$800+", value: "800-plus" },
];
const eventTypes = ["Any Event", "Wedding", "Portrait", "Corporate", "Product", "Food", "Fashion", "Editorial", "Lifestyle"];

const Browse = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("All Locations");
  const [budgetFilter, setBudgetFilter] = useState("all");
  const [eventFilter, setEventFilter] = useState("Any Event");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = photographers.filter((p) => {
    const matchesCategory = activeFilter === "All" || p.categories.includes(activeFilter);
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());
    const matchesLocation = locationFilter === "All Locations" || p.location === locationFilter;
    const matchesEvent = eventFilter === "Any Event" || p.categories.includes(eventFilter);
    return matchesCategory && matchesSearch && matchesLocation && matchesEvent;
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
              Browse our curated network of professional photographers.
            </p>
          </motion.div>

          {/* Search + filter toggle */}
          <div className="mt-8 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name or location…"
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
                    <MapPin className="h-3 w-3" /> Location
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
