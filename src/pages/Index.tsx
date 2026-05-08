import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Star } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import Footer from "@/components/Footer";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturedPhotographers from "@/components/home/FeaturedPhotographers";
import { CategoryFilter } from "@/components/home/CategoryFilter";
import { HomeSearchBar } from "@/components/home/HomeSearchBar";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import photographerService from "@/services/photographer.service";
import { StatsResponse } from "@/types/photographer.types";
import { DiscoveryFeed } from "@/components/home";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";

import heroBg from "@/assets/hero-bg.jpg";

/* Cinematic transition variants */
const cinematicEase = [0.22, 1, 0.36, 1] as const;

const shutterReveal = {
  hidden: { clipPath: "inset(50% 0 50% 0)", opacity: 0 },
  visible: { clipPath: "inset(0% 0 0% 0)", opacity: 1, transition: { duration: 1.2, ease: cinematicEase as unknown as [number, number, number, number] } },
};

const focusReveal = {
  hidden: { filter: "blur(12px)", opacity: 0, y: 30 },
  visible: { filter: "blur(0px)", opacity: 1, y: 0, transition: { duration: 1.4, ease: cinematicEase as unknown as [number, number, number, number] } },
};

interface HeroSectionProps {
  stats?: StatsResponse | null;
  isLoading: boolean;
}

const HeroSection = ({ stats, isLoading }: HeroSectionProps) => {
  const { user, isAuthenticated } = useAuth();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const isPhotographer = user?.role === UserRole.PHOTOGRAPHER;

  const formatNumber = (num: number) => new Intl.NumberFormat('en-IN').format(num);

  return (
    <section ref={heroRef} className="relative flex min-h-[50vh] items-center overflow-hidden">
      {/* Cinematic parallax hero image */}
      <motion.div className="absolute inset-0" style={{ scale: heroScale, y: heroY }}>
        <motion.img
          src={heroBg}
          alt="Photography studio"
          className="h-full w-full object-cover"
          initial={{ scale: 1.15, filter: "blur(8px)" }}
          animate={{ scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 2.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>

      {/* Overlays */}
      <div className="absolute inset-0 bg-background/75 backdrop-blur-[2px]" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
      <div className="absolute inset-0" style={{ boxShadow: "inset 0 0 150px 60px hsl(0 0% 0% / 0.4)" }} />

      <motion.div style={{ opacity: heroOpacity }} className="container relative z-10 pt-16">
        <div className="max-w-2xl">
          <motion.h1
            variants={shutterReveal}
            initial="hidden"
            animate="visible"
            className="font-display text-4xl font-bold leading-tight tracking-tight text-foreground md:text-6xl"
          >
            Discover Stunning <span className="text-gradient">Photography</span>
          </motion.h1>

          <motion.p
            variants={focusReveal}
            initial="hidden"
            animate="visible"
            className="mt-4 font-body text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            Explore breathtaking work from India's top photographers. Browse, get inspired, and book the perfect creative for your story.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Link to="/browse">
              <Button size="lg" className="bg-gradient-warm px-8 py-5 font-body text-sm font-medium text-primary-foreground hover:opacity-90 transition-all duration-500 hover:shadow-[0_0_30px_hsl(0_0%_50%/0.3)]">
                Find Photographers
              </Button>
            </Link>
            {isAuthenticated ? (
              <Link to={isPhotographer ? "/photographer-dashboard" : "/bookings"}>
                <Button variant="outline" size="lg" className="border-border px-8 py-5 font-body text-sm text-foreground hover:bg-secondary transition-all duration-500">
                  {isPhotographer ? "Go to Dashboard" : "View My Bookings"}
                </Button>
              </Link>
            ) : (
              <Link to="/signup">
                <Button variant="outline" size="lg" className="border-border px-8 py-5 font-body text-sm text-foreground hover:bg-secondary transition-all duration-500">
                  Join as Photographer
                </Button>
              </Link>
            )}
          </motion.div>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex items-center gap-5 flex-wrap"
          >
            {isLoading ? (
              <>
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                <div className="h-4 w-px bg-border" />
                <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                <div className="h-4 w-px bg-border" />
                <div className="h-4 w-28 bg-muted animate-pulse rounded" />
              </>
            ) : stats ? (
              <>
                <div className="flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                  <span className="font-body text-xs text-muted-foreground">
                    <strong className="text-foreground">{stats.averageRating.toFixed(1)}/5</strong> rating
                  </span>
                </div>
                <div className="h-3.5 w-px bg-border" />
                <span className="font-body text-xs text-muted-foreground">
                  <strong className="text-foreground">{formatNumber(stats.totalPhotographers)}+</strong> photographers
                </span>
                <div className="h-3.5 w-px bg-border" />
                <span className="font-body text-xs text-muted-foreground">
                  <strong className="text-foreground">{formatNumber(stats.totalBookings)}+</strong> bookings
                </span>
                <div className="h-3.5 w-px bg-border" />
                <span className="font-body text-xs text-muted-foreground">
                  <strong className="text-foreground">{formatNumber(stats.totalUsers)}+</strong> users
                </span>
              </>
            ) : (
              <>
                <div className="h-4 w-24 bg-muted/50 rounded" />
                <div className="h-4 w-px bg-border" />
                <div className="h-4 w-32 bg-muted/50 rounded" />
                <div className="h-4 w-px bg-border" />
                <div className="h-4 w-28 bg-muted/50 rounded" />
              </>
            )}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

const Index = () => {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoadingStats(true);
        const statsData = await photographerService.getStats();
        setStats(statsData);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setIsLoadingStats(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <PageMeta description="Find and book top photographers for weddings, portraits, fashion, and more across India." />
      <Navbar />
      <HeroSection stats={stats} isLoading={isLoadingStats} />

      {/* How It Works */}
      <HowItWorks />

      {/* Featured Photographers */}
      <FeaturedPhotographers />

      {/* Discovery Feed header */}
      <div className="container mx-auto max-w-7xl px-4 pt-10 pb-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            Explore <span className="text-gradient">Work</span>
          </h2>
          <p className="mt-1.5 font-body text-sm text-muted-foreground">
            Photos & reels from photographers across India
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="w-full sm:max-w-xs">
              <HomeSearchBar onSearch={setSearchQuery} />
            </div>
            <div className="flex-1 overflow-hidden">
              <CategoryFilter selected={selectedCategory} onChange={setSelectedCategory} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* The feed */}
      <DiscoveryFeed category={selectedCategory} search={searchQuery || undefined} />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;
