import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useSpring, useMotionValue, useTransform } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════════════════
   OdometerNumber — Slot-machine / odometer style number animation
   Each digit rolls into place independently like an odometer counter
   ════════════════════════════════════════════════════════════════════════ */

interface OdometerNumberProps {
  value: number;
  /** Display formatted (1.2K, 3M) or raw digits */
  formatFn?: (n: number) => string;
  className?: string;
  /** Stagger delay per digit in seconds */
  digitDelay?: number;
}

export function OdometerNumber({
  value,
  formatFn = defaultFormat,
  className = '',
  digitDelay = 0.06,
}: OdometerNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [displayStr, setDisplayStr] = useState('0');

  useEffect(() => {
    if (isInView) {
      setDisplayStr(formatFn(value));
    }
  }, [isInView, value, formatFn]);

  const chars = displayStr.split('');

  return (
    <span ref={ref} className={`inline-flex items-baseline overflow-hidden ${className}`}>
      {chars.map((char, i) => {
        const isDigit = /\d/.test(char);
        if (!isDigit) {
          // Static character (K, M, ., comma)
          return (
            <motion.span
              key={`s-${i}-${char}`}
              initial={{ opacity: 0, y: 8 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * digitDelay + 0.1, duration: 0.3 }}
              className="inline-block"
            >
              {char}
            </motion.span>
          );
        }

        const digit = parseInt(char, 10);
        return (
          <OdometerDigit
            key={`d-${i}`}
            digit={digit}
            delay={i * digitDelay}
            animate={isInView}
          />
        );
      })}
    </span>
  );
}

/* ── Single rolling digit ── */

function OdometerDigit({
  digit,
  delay,
  animate,
}: {
  digit: number;
  delay: number;
  animate: boolean;
}) {
  // Each digit column shows 0-9 stacked, we translate to reveal the target
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const digitHeight = 1.2; // em units

  const target = -digit * digitHeight;
  const y = useSpring(0, { stiffness: 100, damping: 20, mass: 0.8 });

  useEffect(() => {
    if (animate) {
      const timer = setTimeout(() => {
        y.set(target);
      }, delay * 1000);
      return () => clearTimeout(timer);
    }
  }, [animate, target, delay, y]);

  const yEm = useTransform(y, (v) => `${v}em`);

  return (
    <span
      className="relative inline-block overflow-hidden"
      style={{ height: `${digitHeight}em`, width: '0.65em' }}
    >
      <motion.span
        className="absolute left-0 top-0 flex flex-col items-center"
        style={{ y: yEm }}
      >
        {digits.map((d) => (
          <span
            key={d}
            className="flex items-center justify-center"
            style={{ height: `${digitHeight}em`, lineHeight: `${digitHeight}em` }}
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/* ── Default formatter ── */

function defaultFormat(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toString();
}
