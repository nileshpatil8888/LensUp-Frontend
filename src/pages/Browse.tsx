import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, SlidersHorizontal, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import Footer from "@/components/Footer";
import PhotographerCard from "@/components/PhotographerCard";
import photographerService from "@/services/photographer.service";
import { PhotographerCardResponse, Category } from "@/types/photographer.types";
import { useDebounce } from "@/hooks/useDebounce";
import { CATEGORIES, CITIES, BUDGET_RANGES } from "@/constants";

const specialties = [
  { label: "All", value: null },
  ...CATEGORIES.map(c => ({ label: c.label, value: c.value as Category })),
];

const cities = ["All Cities", ...CITIES];

const budgetRanges = BUDGET_RANGES.map(b => ({
  label: b.label,
  min: b.min === 0 && b.max === Infinity ? undefined : b.min,
  max: b.max === Infinity ? undefined : b.max,
}));

const Browse = () => {
  const [activeFilter, setActiveFilter] = useState<Category | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [cityFilter, setCityFilter] = useState("All Cities");
  const [budgetIndex, setBudgetIndex] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [photographers, setPhotographers] = useState<PhotographerCardResponse[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  
  const PAGE_SIZE = 12;

  const fetchPhotographers = useCallback(async (reset: boolean = false, pageNum?: number) => {
    try {
      setLoading(true);
      setError(null);
      
      const currentPage = reset ? 0 : (pageNum !== undefined ? pageNum : page);
      const budgetRange = budgetRanges[budgetIndex];
      
      const params: any = {
        page: currentPage,
        size: PAGE_SIZE,
      };

      // Sanitize search - strip SQL injection and extreme lengths
      const safeSearch = (search || '').replace(/[;'"\\<>]/g, '').trim().substring(0, 100);
      if (safeSearch) params.search = safeSearch;
      if (cityFilter !== "All Cities") params.city = cityFilter;
      if (activeFilter) params.category = activeFilter;
      if (budgetRange.min !== undefined) params.minPrice = budgetRange.min;
      if (budgetRange.max !== undefined) params.maxPrice = budgetRange.max;

      const response = await photographerService.searchPhotographers(params);
      
      if (reset) {
        setPhotographers(response.content);
        setPage(0);
      } else {
        setPhotographers(prev => [...prev, ...response.content]);
        setPage(currentPage);
      }
      
      setTotalElements(response.totalElements);
      setHasMore(response.content.length === PAGE_SIZE && (currentPage + 1) < response.totalPages);
      
    } catch (err: any) {
      console.error('Error fetching photographers:', err);
      setError(err.response?.data?.message || 'Failed to load photographers');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, cityFilter, activeFilter, budgetIndex, page]);

  // Fetch photographers when filters change (uses debounced search)
  useEffect(() => {
    fetchPhotographers(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, debouncedSearch, cityFilter, budgetIndex]);

  // Infinite scroll observer — auto-fetch next page when sentinel is visible
  useEffect(() => {
    if (!loadMoreRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          const nextPage = page + 1;
          fetchPhotographers(false, nextPage);
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, page]);

  const loadMore = () => {
    const nextPage = page + 1;
    fetchPhotographers(false, nextPage);
  };

  const activeFilterCount = [
    cityFilter !== "All Cities",
    budgetIndex !== 0,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setCityFilter("All Cities");
    setBudgetIndex(0);
    setActiveFilter(null);
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="Browse Photographers" description="Browse and discover top photographers across India by specialty, city, and budget." />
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="font-body text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> City
                  </label>
                  <Select value={cityFilter} onValueChange={setCityFilter}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="font-body text-xs text-muted-foreground">Budget Range</label>
                  <Select value={budgetIndex.toString()} onValueChange={(v) => setBudgetIndex(parseInt(v))}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {budgetRanges.map((b, idx) => (
                        <SelectItem key={idx} value={idx.toString()}>{b.label}</SelectItem>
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
                key={s.label}
                size="sm"
                variant={activeFilter === s.value ? "default" : "outline"}
                onClick={() => setActiveFilter(s.value)}
                className={
                  activeFilter === s.value
                    ? "bg-gradient-warm font-body text-xs text-primary-foreground"
                    : "border-border font-body text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                }
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container">
          <p className="mb-4 font-body text-sm text-muted-foreground">
            {loading && page === 0 ? 'Loading...' : `${totalElements} photographer${totalElements !== 1 ? "s" : ""} found`}
          </p>

          {error && (
            <div className="py-20 text-center">
              <p className="font-body text-red-500 mb-4">{error}</p>
              <Button onClick={() => fetchPhotographers(true)} variant="outline" className="border-border font-body text-foreground">
                Try Again
              </Button>
            </div>
          )}

          {!error && photographers.length > 0 && (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {photographers.map((p) => (
                  <PhotographerCard key={p.id} {...p} />
                ))}
              </div>

              {/* Infinite scroll sentinel */}
              <div ref={loadMoreRef} className="h-1" />

              {hasMore && !loading && (
                <div className="mt-12 text-center">
                  <Button 
                    onClick={loadMore}
                    variant="outline"
                    className="border-border font-body text-foreground hover:bg-secondary"
                  >
                    Load More
                  </Button>
                </div>
              )}

              {loading && page > 0 && (
                <div className="mt-12 text-center">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                </div>
              )}
            </>
          )}

          {!loading && !error && photographers.length === 0 && (
            <div className="py-20 text-center">
              <Search className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="font-body font-medium text-foreground">No photographers found</p>
              <p className="font-body text-sm text-muted-foreground mt-1">Try adjusting your filters or search query.</p>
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
