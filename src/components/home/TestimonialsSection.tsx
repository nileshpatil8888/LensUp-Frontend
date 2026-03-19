import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { reviewService } from '@/services/review.service';
import type { Review } from '@/types/review.types';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );
}

function TestimonialCard({ review, index }: { review: Review; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <Quote className="h-6 w-6 text-primary/30" />
      <p className="flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-4">
        {review.comment}
      </p>
      <div className="flex items-center gap-3 pt-2 border-t border-border/50">
        {review.clientAvatar ? (
          <img
            src={review.clientAvatar}
            alt={review.clientName || 'Client'}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
            {(review.clientName || 'C')[0]}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {review.clientName || 'Happy Client'}
          </p>
          <StarRating rating={review.rating} />
        </div>
      </div>
    </motion.div>
  );
}

function TestimonialSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 animate-pulse">
      <div className="h-6 w-6 rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-3 rounded bg-muted w-full" />
        <div className="h-3 rounded bg-muted w-5/6" />
        <div className="h-3 rounded bg-muted w-4/6" />
      </div>
      <div className="flex items-center gap-3 pt-2 border-t border-border/50">
        <div className="h-9 w-9 rounded-full bg-muted" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 rounded bg-muted w-24" />
          <div className="h-3 rounded bg-muted w-16" />
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['featured-reviews'],
    queryFn: () => reviewService.getFeaturedReviews(6),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (!isLoading && (!reviews || reviews.length === 0)) return null;

  return (
    <section className="container mx-auto max-w-7xl px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
          What Clients <span className="text-gradient">Say</span>
        </h2>
        <p className="mt-1.5 font-body text-sm text-muted-foreground">
          Real reviews from real people who found their perfect photographer
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }, (_, i) => <TestimonialSkeleton key={i} />)
          : reviews?.map((review, index) => (
              <TestimonialCard key={review.id} review={review} index={index} />
            ))}
      </div>
    </section>
  );
}
