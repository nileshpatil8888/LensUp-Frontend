import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Search, Shield, Star, Users, Handshake } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotographerCard from "@/components/PhotographerCard";
import { photographers } from "@/data/photographers";

import heroBg from "@/assets/hero-bg.jpg";
import categoryWedding from "@/assets/category-wedding.jpg";
import categoryFashion from "@/assets/category-fashion.jpg";
import categoryCorporate from "@/assets/category-corporate.jpg";
import categoryFood from "@/assets/category-food.jpg";

const categories = [
  { name: "Shaadi & Wedding", image: categoryWedding },
  { name: "Pre-Wedding", image: categoryFashion },
  { name: "Corporate & Events", image: categoryCorporate },
  { name: "Food & Product", image: categoryFood },
];

const steps = [
  { icon: Search, title: "Browse", desc: "Explore photographers by city, specialty, budget, and event type — from Haldi to Reception." },
  { icon: Users, title: "Connect", desc: "View portfolios, read reviews, and message photographers directly. Photographers can also hire each other!" },
  { icon: Handshake, title: "Collaborate", desc: "Photographers can send collab requests for second shooter, assistant, or co-shoot opportunities." },
  { icon: Shield, title: "Book with Confidence", desc: "Secure your booking with verified professionals and satisfaction guarantee." },
];

/* Cinematic transition variants */
const cinematicEase = [0.22, 1, 0.36, 1] as const;

const shutterReveal = {
  hidden: { clipPath: "inset(50% 0 50% 0)", opacity: 0 },
  visible: { clipPath: "inset(0% 0 0% 0)", opacity: 1, transition: { duration: 1.2, ease: cinematicEase as unknown as [number, number, number, number] } },
};

const focusReveal = {
  hidden: { filter: "blur(12px)", opacity: 0, y: 30 },
  visible: { filter: "blur(0px)", opacity: 1, y: 0, transition: { duration: 1.4, ease: cinematicEase as unknown as [number, number, number, number] } },
};

const softFadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 1, delay: i * 0.15, ease: cinematicEase as unknown as [number, number, number, number] },
  }),
};

const HeroSection = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <section ref={heroRef} className="relative flex min-h-[100vh] items-center overflow-hidden">
      {/* Cinematic parallax hero image with slow zoom */}
      <motion.div className="absolute inset-0" style={{ scale: heroScale, y: heroY }}>
        <motion.img
          src={heroBg}
          alt="Photography studio"
          className="h-full w-full object-cover"
          initial={{ scale: 1.15, filter: "blur(8px)" }}
          animate={{ scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 2.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>

      {/* Cinematic dark overlays */}
      <div className="absolute inset-0 bg-background/75 backdrop-blur-[2px]" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />

      {/* Vignette effect */}
      <div className="absolute inset-0" style={{ boxShadow: "inset 0 0 150px 60px hsl(0 0% 0% / 0.4)" }} />

      <motion.div style={{ opacity: heroOpacity }} className="container relative z-10 pt-16">
        <div className="max-w-2xl">
          {/* Shutter reveal on heading */}
          <motion.h1
            variants={shutterReveal}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl font-bold leading-tight tracking-tight text-foreground md:text-7xl"
          >
            India's Premier <span className="text-gradient">Photography</span> Platform
          </motion.h1>

          {/* Focus blur → sharp on subtext */}
          <motion.p
            variants={focusReveal}
            initial="hidden"
            animate="visible"
            className="mt-6 font-body text-lg leading-relaxed text-muted-foreground md:text-xl"
          >
            Book top photographers for weddings, pre-weddings, portraits & more. Photographers can also collaborate and hire each other.
          </motion.p>

          {/* Elegant slow fade-in buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col gap-4 sm:flex-row"
          >
            <Link to="/browse">
              <Button size="lg" className="bg-gradient-warm px-10 py-6 font-body text-base font-medium text-primary-foreground hover:opacity-90 transition-all duration-500 hover:shadow-[0_0_30px_hsl(0_0%_50%/0.3)]">
                Browse Photographers
              </Button>
            </Link>
            <Link to="/signup">
              <Button variant="outline" size="lg" className="border-border px-10 py-6 font-body text-base text-foreground hover:bg-secondary transition-all duration-500">
                Join as Photographer
              </Button>
            </Link>
          </motion.div>

          {/* Stats with staggered focus reveal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 flex items-center gap-6"
          >
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="font-body text-sm text-muted-foreground">
                <strong className="text-foreground">4.9/5</strong> avg rating
              </span>
            </div>
            <div className="h-4 w-px bg-border" />
            <span className="font-body text-sm text-muted-foreground">
              <strong className="text-foreground">5,000+</strong> photographers
            </span>
            <div className="h-4 w-px bg-border" />
            <span className="font-body text-sm text-muted-foreground">
              <strong className="text-foreground">50k+</strong> bookings
            </span>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

const CategoriesSection = () => (
  <section className="py-24">
    <div className="container">
      <motion.div
        variants={focusReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="text-center"
      >
        <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
          Browse by <span className="text-gradient">Category</span>
        </h2>
        <p className="mx-auto mt-3 max-w-lg font-body text-muted-foreground">
          From grand Indian weddings to corporate events — find the perfect specialist.
        </p>
      </motion.div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.name}
            custom={i}
            variants={softFadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            <Link
              to="/browse"
              className="group relative block aspect-[3/4] overflow-hidden rounded-lg"
            >
              {/* Lens zoom + focus effect on hover */}
              <div className="h-full w-full overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-all duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:brightness-110"
                  loading="lazy"
                />
              </div>
              {/* Exposure shift overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent transition-opacity duration-700 group-hover:opacity-80" />
              <div className="absolute bottom-0 left-0 right-0 p-5 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-[-4px]">
                <h3 className="font-display text-xl font-semibold text-foreground">{cat.name}</h3>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const FeaturedSection = () => (
  <section className="border-t border-border bg-card/50 py-24">
    <div className="container">
      <motion.div
        variants={focusReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="flex items-end justify-between"
      >
        <div>
          <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
            Featured <span className="text-gradient">Photographers</span>
          </h2>
          <p className="mt-3 font-body text-muted-foreground">
            Top-rated talent across India with exceptional portfolios and reviews.
          </p>
        </div>
        <Link to="/browse" className="hidden font-body text-sm text-primary hover:underline md:block">
          View all →
        </Link>
      </motion.div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photographers.slice(0, 6).map((p) => (
          <PhotographerCard key={p.id} {...p} />
        ))}
      </div>
    </div>
  </section>
);

const HowItWorksSection = () => (
  <section className="py-24">
    <div className="container">
      <motion.h2
        variants={focusReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="text-center font-display text-3xl font-bold text-foreground md:text-4xl"
      >
        How It <span className="text-gradient">Works</span>
      </motion.h2>
      <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <motion.div
            key={step.title}
            custom={i}
            variants={softFadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="text-center group"
          >
            {/* Aperture-style icon reveal */}
            <motion.div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-warm transition-shadow duration-700 group-hover:shadow-[0_0_25px_hsl(0_0%_50%/0.3)]"
              whileHover={{ rotate: 90, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }}
            >
              <step.icon className="h-6 w-6 text-primary-foreground" />
            </motion.div>
            <h3 className="mt-5 font-display text-xl font-semibold text-foreground">{step.title}</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const CTASection = () => (
  <section className="border-t border-border py-24">
    <div className="container text-center">
      <motion.div
        variants={focusReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <h2 className="font-display text-3xl font-bold text-foreground md:text-5xl">
          Ready to Capture Your <span className="text-gradient">Moment</span>?
        </h2>
        <p className="mx-auto mt-4 max-w-md font-body text-muted-foreground">
          Join thousands of photographers and clients across India on LensUp.
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 flex justify-center gap-4"
      >
        <Link to="/browse">
          <Button size="lg" className="bg-gradient-warm px-10 py-6 font-body font-medium text-primary-foreground hover:opacity-90 transition-all duration-500 hover:shadow-[0_0_30px_hsl(0_0%_50%/0.3)]">
            Get Started
          </Button>
        </Link>
      </motion.div>
    </div>
  </section>
);

const Index = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <HeroSection />
    <CategoriesSection />
    <FeaturedSection />
    <HowItWorksSection />
    <CTASection />
    <Footer />
  </div>
);

export default Index;
