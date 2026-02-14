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

const cardReveal = {
  hidden: { opacity: 0, y: 30, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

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
    variants={cardReveal}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, margin: "-50px" }}
  >
    <Link
      to={`/photographer/${id}`}
      className="group block overflow-hidden rounded-lg border border-border bg-card transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-primary/30 hover:shadow-glow"
    >
      {/* Lens focus + exposure shift on hover */}
      <div className="aspect-square overflow-hidden">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition-all duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] group-hover:brightness-110"
          loading="lazy"
        />
      </div>
      <div className="p-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-[-2px]">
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
