import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Shield, Star, Users } from "lucide-react";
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
  { name: "Wedding", image: categoryWedding },
  { name: "Fashion", image: categoryFashion },
  { name: "Corporate", image: categoryCorporate },
  { name: "Food & Product", image: categoryFood },
];

const steps = [
  { icon: Search, title: "Browse", desc: "Explore curated photographers by specialty, location, and budget." },
  { icon: Users, title: "Connect", desc: "View portfolios, read reviews, and message photographers directly." },
  { icon: Shield, title: "Book with Confidence", desc: "Secure booking with verified professionals and satisfaction guarantee." },
];

const Index = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative flex min-h-[90vh] items-center overflow-hidden pt-16">
      <div className="absolute inset-0">
        <img src={heroBg} alt="Photography studio" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
      </div>
      <div className="container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <h1 className="font-display text-5xl font-bold leading-tight tracking-tight text-foreground md:text-7xl">
            Find Your <span className="text-gradient">Perfect</span> Photographer
          </h1>
          <p className="mt-6 font-body text-lg leading-relaxed text-muted-foreground md:text-xl">
            Connect with vetted, world-class photographers for weddings, portraits, events, and more.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link to="/browse">
              <Button size="lg" className="bg-gradient-warm px-8 font-body text-base font-medium text-primary-foreground hover:opacity-90">
                Browse Photographers
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="border-border px-8 font-body text-base text-foreground hover:bg-secondary">
              Post a Job
            </Button>
          </div>
          <div className="mt-10 flex items-center gap-6">
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="font-body text-sm text-muted-foreground">
                <strong className="text-foreground">4.9/5</strong> avg rating
              </span>
            </div>
            <div className="h-4 w-px bg-border" />
            <span className="font-body text-sm text-muted-foreground">
              <strong className="text-foreground">2,500+</strong> photographers
            </span>
            <div className="h-4 w-px bg-border" />
            <span className="font-body text-sm text-muted-foreground">
              <strong className="text-foreground">10k+</strong> bookings
            </span>
          </div>
        </motion.div>
      </div>
    </section>

    {/* Categories */}
    <section className="py-24">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
            Browse by <span className="text-gradient">Category</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg font-body text-muted-foreground">
            Whatever the occasion, find a specialist who captures it perfectly.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Link
                to="/browse"
                className="group relative block aspect-[3/4] overflow-hidden rounded-lg"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="font-display text-xl font-semibold text-foreground">{cat.name}</h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Featured Photographers */}
    <section className="border-t border-border bg-card/50 py-24">
      <div className="container">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Featured <span className="text-gradient">Photographers</span>
            </h2>
            <p className="mt-3 font-body text-muted-foreground">
              Hand-picked talent with exceptional portfolios and reviews.
            </p>
          </div>
          <Link to="/browse" className="hidden font-body text-sm text-primary hover:underline md:block">
            View all →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photographers.map((p) => (
            <PhotographerCard key={p.id} {...p} />
          ))}
        </div>
      </div>
    </section>

    {/* How It Works */}
    <section className="py-24">
      <div className="container">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center font-display text-3xl font-bold text-foreground md:text-4xl"
        >
          How It <span className="text-gradient">Works</span>
        </motion.h2>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-warm">
                <step.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="border-t border-border py-24">
      <div className="container text-center">
        <h2 className="font-display text-3xl font-bold text-foreground md:text-5xl">
          Ready to Capture Your <span className="text-gradient">Moment</span>?
        </h2>
        <p className="mx-auto mt-4 max-w-md font-body text-muted-foreground">
          Join thousands who've found their perfect photographer on LensCraft.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link to="/browse">
            <Button size="lg" className="bg-gradient-warm px-8 font-body font-medium text-primary-foreground hover:opacity-90">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </section>

    <Footer />
  </div>
);

export default Index;
