import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Star, MapPin, ArrowRight } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import photographerService from '@/services/photographer.service';
import type { PhotographerCardResponse } from '@/types/photographer.types';

const categoryLabels: Record<string, string> = {
  WEDDING: 'Wedding',
  PRE_WEDDING: 'Pre-Wedding',
  PORTRAIT: 'Portrait',
  FASHION: 'Fashion',
  CORPORATE: 'Corporate',
  FOOD: 'Food',
  PRODUCT: 'Product',
  LIFESTYLE: 'Lifestyle',
  SANGEET: 'Sangeet',
  HALDI: 'Haldi',
  MEHENDI: 'Mehendi',
};

function PhotographerMiniCard({ p }: { p: PhotographerCardResponse }) {
  const initials = p.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Link to={`/photographer/${p.id}`} className="block">
      <div className="group relative flex min-w-[220px] flex-col items-center rounded-2xl border border-border/50 bg-card p-5 text-center transition-all duration-300 hover:shadow-lg hover:border-primary/30 hover:-translate-y-1">
        <Avatar className="h-16 w-16 ring-2 ring-primary/20 transition-all group-hover:ring-primary/50">
          <AvatarImage src={p.profileImageUrl} alt={p.name} className="object-cover" />
          <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        <h4 className="mt-3 font-display text-sm font-semibold text-foreground truncate max-w-full">
          {p.name}
        </h4>

        <div className="mt-1 flex items-center gap-1 text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="font-body text-xs">{p.city}</span>
        </div>

        <div className="mt-2 flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
          <span className="font-body text-xs font-medium text-foreground">{p.rating.toFixed(1)}</span>
          {p.totalReviews > 0 && (
            <span className="font-body text-xs text-muted-foreground">({p.totalReviews})</span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap justify-center gap-1">
          {p.categories.slice(0, 3).map((cat) => (
            <Badge key={cat} variant="secondary" className="px-1.5 py-0 text-[10px]">
              {categoryLabels[cat] || cat}
            </Badge>
          ))}
          {p.categories.length > 3 && (
            <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
              +{p.categories.length - 3}
            </Badge>
          )}
        </div>

        <p className="mt-3 font-body text-xs text-muted-foreground">
          From <strong className="text-foreground">₹{p.startingPrice.toLocaleString('en-IN')}</strong>
        </p>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="flex min-w-[220px] flex-col items-center rounded-2xl border border-border/50 bg-card p-5 animate-pulse">
      <div className="h-16 w-16 rounded-full bg-muted" />
      <div className="mt-3 h-4 w-24 rounded bg-muted" />
      <div className="mt-2 h-3 w-16 rounded bg-muted" />
      <div className="mt-2 h-3 w-12 rounded bg-muted" />
      <div className="mt-3 flex gap-1">
        <div className="h-4 w-14 rounded-full bg-muted" />
        <div className="h-4 w-14 rounded-full bg-muted" />
      </div>
      <div className="mt-3 h-3 w-20 rounded bg-muted" />
    </div>
  );
}

export default function FeaturedPhotographers() {
  const { data: photographers, isLoading, isError } = useQuery({
    queryKey: ['featured-photographers'],
    queryFn: () => photographerService.getFeaturedPhotographers(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (isError) return null;

  return (
    <section className="container mx-auto max-w-7xl px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as const }}
      >
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
              Top <span className="text-gradient">Photographers</span>
            </h2>
            <p className="mt-1.5 font-body text-sm text-muted-foreground">
              Highest-rated professionals trusted by thousands
            </p>
          </div>
          <Link
            to="/browse"
            className="hidden items-center gap-1 font-body text-sm font-medium text-primary hover:underline sm:flex"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>

      <div className="mt-6 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
        <div className="flex gap-4">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : photographers?.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                >
                  <PhotographerMiniCard p={p} />
                </motion.div>
              ))}
        </div>
      </div>

      <div className="mt-4 text-center sm:hidden">
        <Link
          to="/browse"
          className="inline-flex items-center gap-1 font-body text-sm font-medium text-primary hover:underline"
        >
          View All Photographers <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
