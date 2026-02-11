import { Link } from "react-router-dom";
import { Star, MapPin } from "lucide-react";
import { motion } from "framer-motion";

interface PhotographerCardProps {
  id: string;
  name: string;
  specialty: string;
  location: string;
  rating: number;
  reviewCount: number;
  priceRange: string;
  image: string;
}

const PhotographerCard = ({
  id,
  name,
  specialty,
  location,
  rating,
  reviewCount,
  priceRange,
  image,
}: PhotographerCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5 }}
  >
    <Link
      to={`/photographer/${id}`}
      className="group block overflow-hidden rounded-lg border border-border bg-card transition-all hover:border-primary/30 hover:shadow-glow"
    >
      <div className="aspect-square overflow-hidden">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold text-foreground">{name}</h3>
        <p className="mt-0.5 font-body text-sm text-primary">{specialty}</p>
        <div className="mt-2 flex items-center gap-1 text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          <span className="font-body text-xs">{location}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" />
            <span className="font-body text-sm font-medium text-foreground">{rating}</span>
            <span className="font-body text-xs text-muted-foreground">({reviewCount})</span>
          </div>
          <span className="font-body text-sm font-medium text-foreground">{priceRange}</span>
        </div>
      </div>
    </Link>
  </motion.div>
);

export default PhotographerCard;
