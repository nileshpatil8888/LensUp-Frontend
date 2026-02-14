import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const ShutterToggle = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return !document.documentElement.classList.contains("light");
    }
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.remove("light");
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
  }, [isDark]);

  const bladeCount = 6;
  const blades = Array.from({ length: bladeCount });

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="relative h-9 w-9 rounded-full focus:outline-none group"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {/* Outer ring */}
      <div className="absolute inset-0 rounded-full border-2 border-muted-foreground/40 group-hover:border-primary transition-colors" />

      {/* Shutter blades container */}
      <div className="absolute inset-[3px] rounded-full overflow-hidden">
        {/* Background */}
        <div className={`absolute inset-0 rounded-full transition-colors duration-500 ${isDark ? "bg-muted" : "bg-foreground/10"}`} />

        {/* Blades */}
        {blades.map((_, i) => {
          const angle = (360 / bladeCount) * i;
          return (
            <motion.div
              key={i}
              className="absolute top-1/2 left-1/2 origin-[0%_50%]"
              style={{
                rotate: `${angle}deg`,
                width: "100%",
                height: "40%",
                marginTop: "-20%",
              }}
              animate={{
                rotate: isDark ? angle + 15 : angle + 45,
              }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            >
              <div
                className={`h-full w-full transition-colors duration-500 ${
                  isDark
                    ? "bg-foreground/70"
                    : "bg-muted-foreground/30"
                }`}
                style={{
                  clipPath: "polygon(30% 0%, 100% 15%, 100% 85%, 30% 100%)",
                }}
              />
            </motion.div>
          );
        })}

        {/* Center aperture / lens */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full z-10"
          animate={{
            width: isDark ? 10 : 18,
            height: isDark ? 10 : 18,
          }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          <div className={`h-full w-full rounded-full transition-colors duration-500 ${
            isDark
              ? "bg-primary shadow-[0_0_8px_hsl(36_80%_55%/0.5)]"
              : "bg-primary shadow-[0_0_6px_hsl(36_80%_55%/0.3)]"
          }`} />
        </motion.div>
      </div>
    </button>
  );
};

export default ShutterToggle;
