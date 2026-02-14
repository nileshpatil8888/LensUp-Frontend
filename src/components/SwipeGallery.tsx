import { useState } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";

interface SwipeGalleryProps {
  images: string[];
  className?: string;
  aspectRatio?: string;
}

const SwipeGallery = ({ images, className = "", aspectRatio = "aspect-[4/3]" }: SwipeGalleryProps) => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const swipeThreshold = 50;

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -swipeThreshold && index < images.length - 1) {
      setDirection(1);
      setIndex((i) => i + 1);
    } else if (info.offset.x > swipeThreshold && index > 0) {
      setDirection(-1);
      setIndex((i) => i - 1);
    }
  };

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? "-100%" : "100%", opacity: 0 }),
  };

  return (
    <div className={`relative overflow-hidden rounded-xl ${aspectRatio} ${className}`}>
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.img
          key={index}
          src={images[index]}
          alt={`Slide ${index + 1}`}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={handleDragEnd}
          className="absolute inset-0 h-full w-full cursor-grab object-cover active:cursor-grabbing"
        />
      </AnimatePresence>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i); }}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index ? "w-6 bg-foreground" : "w-1.5 bg-foreground/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default SwipeGallery;
