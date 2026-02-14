import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, type ReactNode } from "react";

const BLADE_COUNT = 8;
const DURATION = 1.6;
const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/**
 * Wraps page content with a cinematic camera aperture opening animation.
 * Dark blades converge at center then rotate open to reveal the page beneath.
 */
const ApertureReveal = ({ children }: { children: ReactNode }) => {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    // Small delay so the closed aperture is visible first
    const t = setTimeout(() => setRevealed(true), 150);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Page content fades in behind the aperture */}
      <motion.div
        initial={{ opacity: 0, scale: 1.02 }}
        animate={{ opacity: revealed ? 1 : 0, scale: revealed ? 1 : 1.02 }}
        transition={{ duration: DURATION * 0.8, delay: 0.3, ease: EASE }}
        className="relative z-0"
      >
        {children}
      </motion.div>

      {/* Aperture overlay */}
      <AnimatePresence>
        {!revealed ? null : (
          <motion.div
            className="pointer-events-none fixed inset-0 z-50"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: DURATION * 0.7, ease: EASE }}
          >
            {/* Soft shadow behind blades */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: "radial-gradient(circle at 50% 50%, transparent 0%, hsl(0 0% 4% / 0.8) 100%)",
              }}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: DURATION * 0.6, delay: 0.2, ease: EASE }}
            />

            {/* Aperture blades */}
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="xMidYMid slice"
            >
              {Array.from({ length: BLADE_COUNT }).map((_, i) => {
                const angle = (360 / BLADE_COUNT) * i;
                return (
                  <motion.g
                    key={i}
                    style={{ transformOrigin: "50px 50px" }}
                    initial={{ rotate: angle }}
                    animate={{ rotate: angle + 45 }}
                    transition={{
                      duration: DURATION,
                      ease: EASE,
                      delay: 0.15,
                    }}
                  >
                    <motion.path
                      d="M50,50 L30,10 L70,10 Z"
                      fill="hsl(0 0% 6%)"
                      stroke="hsl(0 0% 12%)"
                      strokeWidth="0.3"
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 0 }}
                      transition={{
                        duration: DURATION * 0.5,
                        delay: DURATION * 0.4,
                        ease: EASE,
                      }}
                    />
                  </motion.g>
                );
              })}

              {/* Center circle – the "lens" opening */}
              <motion.circle
                cx="50"
                cy="50"
                fill="hsl(0 0% 4%)"
                initial={{ r: 50 }}
                animate={{ r: 0 }}
                transition={{
                  duration: DURATION,
                  ease: EASE,
                  delay: 0.1,
                }}
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ApertureReveal;
