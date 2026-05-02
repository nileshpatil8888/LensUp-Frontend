import { Link } from "react-router-dom";
import { Star, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { Category } from "@/types/photographer.types";

interface PhotographerCardProps {
  id: string;
  name: string;
  city: string;
  state: string;
  profileImageUrl: string;
  rating: number;
  totalReviews: number;
  startingPrice: number;
  maxPrice: number;
  categories: Category[];
  isVerified?: boolean;
}

const cardReveal = {
  hidden: { opacity: 0, y: 30, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

const formatPrice = (price: number) => {
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)}L`;
  if (price >= 1000) return `₹${(price / 1000).toFixed(0)}K`;
  return `₹${price}`;
};

const formatCategory = (category: Category) => {
  return category.replace(/_/g, " ").split(" ").map(word => 
    word.charAt(0) + word.slice(1).toLowerCase()
  ).join(" ");
};

const PhotographerCard = ({
  id,
  name,
  city,
  state,
  profileImageUrl,
  rating,
  totalReviews,
  startingPrice,
  maxPrice,
  categories,
  isVerified,
}: PhotographerCardProps) => {
  const location = `${city}, ${state}`;
  const specialty = categories.length > 0 ? formatCategory(categories[0]) : "Photography";
  const priceRange = `${formatPrice(startingPrice)} - ${formatPrice(maxPrice)}`;

  return (
    <motion.div
      variants={cardReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
    >
      <Link
        to={`/photographer/${id}`}
        className="group block overflow-hidden rounded-lg border border-border bg-card transition-all duration-700 ease-cinematic hover:border-primary/30 hover:shadow-glow"
      >
        {/* Lens focus + exposure shift on hover */}
        <div className="aspect-square overflow-hidden">
          <img
            src={profileImageUrl}
            alt={name}
            className="h-full w-full object-cover transition-all duration-1200 ease-cinematic group-hover:scale-[1.06] group-hover:brightness-110"
            loading="lazy"
          />
        </div>
        <div className="p-4 transition-transform duration-500 ease-cinematic group-hover:translate-y-[-2px]">
          <h3 className="font-display text-lg font-semibold text-foreground">{name}</h3>
          {isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-medium text-blue-400 border border-blue-500/20 mt-0.5">
              ✓ Verified
            </span>
          )}
          <p className="mt-0.5 font-body text-sm text-primary">{specialty}</p>
          <div className="mt-2 flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span className="font-body text-xs">{location}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-primary text-primary" />
              <span className="font-body text-sm font-medium text-foreground">{(rating ?? 0).toFixed(1)}</span>
              <span className="font-body text-xs text-muted-foreground">({totalReviews})</span>
            </div>
            <span className="font-body text-sm font-medium text-foreground">{priceRange}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PhotographerCard;
