import { motion } from 'framer-motion';
import { Search, CalendarCheck, Camera } from 'lucide-react';

const steps = [
  {
    icon: Search,
    title: 'Browse',
    description: 'Explore photographers by category, city, or style. View portfolios and compare pricing.',
  },
  {
    icon: CalendarCheck,
    title: 'Book',
    description: 'Check real‑time availability and book your perfect match in minutes.',
  },
  {
    icon: Camera,
    title: 'Shoot',
    description: 'Get stunning photos & reels delivered to your inbox. Rate and review your experience.',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function HowItWorks() {
  return (
    <section className="border-y border-border/40 bg-secondary/30">
      <div className="container mx-auto max-w-7xl px-4 py-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            How It <span className="text-gradient">Works</span>
          </h2>
          <p className="mx-auto mt-2 max-w-lg font-body text-sm text-muted-foreground">
            From discovery to delivery — book a photographer in three simple steps
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 grid gap-6 md:grid-cols-3"
        >
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                variants={cardVariants}
                className="group relative flex flex-col items-center rounded-2xl border border-border/50 bg-card p-8 text-center transition-shadow duration-300 hover:shadow-lg"
              >
                {/* Step number */}
                <span className="absolute -top-3 left-4 rounded-full bg-primary px-2.5 py-0.5 font-body text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>

                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
