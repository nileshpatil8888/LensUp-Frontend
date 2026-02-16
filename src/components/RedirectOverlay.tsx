import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Check, ArrowRight, Loader2 } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

interface RedirectOverlayProps {
  active: boolean;
  message: string;
  subMessage?: string;
  to: string;
  delay?: number;
  icon?: "success" | "loading" | "navigate";
}

const RedirectOverlay = ({
  active,
  message,
  subMessage,
  to,
  delay = 1800,
  icon = "success",
}: RedirectOverlayProps) => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"enter" | "exit">("enter");

  useEffect(() => {
    if (!active) return;

    const exitTimer = setTimeout(() => setPhase("exit"), delay - 600);
    const navTimer = setTimeout(() => navigate(to), delay);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(navTimer);
    };
  }, [active, to, delay, navigate]);

  const IconComponent = () => {
    if (icon === "loading") return <Loader2 className="h-6 w-6 text-primary-foreground animate-spin" />;
    if (icon === "navigate") return <ArrowRight className="h-6 w-6 text-primary-foreground" />;
    return <Check className="h-6 w-6 text-primary-foreground" strokeWidth={3} />;
  };

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          {/* Backdrop with blur */}
          <motion.div
            className="absolute inset-0 bg-background/80 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: EASE }}
          />

          {/* Lens ring effect */}
          <motion.div
            className="absolute rounded-full border border-primary/20"
            initial={{ width: 0, height: 0, opacity: 0 }}
            animate={
              phase === "enter"
                ? { width: 280, height: 280, opacity: 1 }
                : { width: 400, height: 400, opacity: 0 }
            }
            transition={{ duration: 0.8, ease: EASE }}
          />
          <motion.div
            className="absolute rounded-full border border-primary/10"
            initial={{ width: 0, height: 0, opacity: 0 }}
            animate={
              phase === "enter"
                ? { width: 340, height: 340, opacity: 1 }
                : { width: 500, height: 500, opacity: 0 }
            }
            transition={{ duration: 1, ease: EASE, delay: 0.1 }}
          />

          {/* Content */}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-5"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={
              phase === "enter"
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 1.05, y: -10 }
            }
            transition={{ duration: 0.5, ease: EASE, delay: phase === "enter" ? 0.2 : 0 }}
          >
            {/* Icon circle */}
            <motion.div
              className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-warm shadow-lg"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
            >
              <IconComponent />
            </motion.div>

            {/* Shutter line accent */}
            <motion.div
              className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
              initial={{ width: 0 }}
              animate={{ width: 120 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
            />

            {/* Message */}
            <motion.h2
              className="font-display text-2xl font-bold text-foreground"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.45 }}
            >
              {message}
            </motion.h2>

            {subMessage && (
              <motion.p
                className="font-body text-sm text-muted-foreground max-w-xs text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, ease: EASE, delay: 0.55 }}
              >
                {subMessage}
              </motion.p>
            )}

            {/* Progress dots */}
            <motion.div
              className="flex gap-1.5 mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-primary/40"
                  animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.3, 1] }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RedirectOverlay;
