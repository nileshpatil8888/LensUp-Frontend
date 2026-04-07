"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  Camera,
  Sparkles,
  ArrowRight,
  Mail,
  Users,
  Code2,
  Heart,
  CheckCircle2,
  Loader2,
  Calendar,
  Film,
  Star,
  MessageSquare,
  Send,
} from "lucide-react";

/* ═══════════════════════════════════════════
   ANIMATIONS
   ═══════════════════════════════════════════ */

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];

const shutterReveal = {
  hidden: { clipPath: "inset(50% 0 50% 0)", opacity: 0 },
  visible: {
    clipPath: "inset(0% 0 0% 0)",
    opacity: 1,
    transition: { duration: 1.2, ease },
  },
};

const focusReveal = {
  hidden: { filter: "blur(12px)", opacity: 0, y: 30 },
  visible: {
    filter: "blur(0px)",
    opacity: 1,
    y: 0,
    transition: { duration: 1.4, ease },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: i * 0.12, ease },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

/* ═══════════════════════════════════════════
   FEATURES DATA
   ═══════════════════════════════════════════ */

const features = [
  {
    icon: Camera,
    title: "Browse Photographers",
    description:
      "Discover talented photographers in your area, explore portfolios, and find the perfect match.",
  },
  {
    icon: Calendar,
    title: "Seamless Booking",
    description:
      "Book sessions with real-time availability, instant confirmations, and flexible scheduling.",
  },
  {
    icon: Film,
    title: "Reels & Stories",
    description:
      "Watch cinematic reels and behind-the-scenes content from photographers worldwide.",
  },
  {
    icon: Star,
    title: "Verified Reviews",
    description:
      "Read authentic reviews from real clients to make confident decisions.",
  },
  {
    icon: Users,
    title: "Community Feed",
    description:
      "A vibrant community of photography enthusiasts. Share, inspire, and connect.",
  },
  {
    icon: MessageSquare,
    title: "Direct Messaging",
    description:
      "Communicate directly with photographers. Discuss ideas, share mood boards, and plan.",
  },
];

/* ═══════════════════════════════════════════
   LEAD CAPTURE FORM
   ═══════════════════════════════════════════ */

type FormStatus = "idle" | "loading" | "success" | "error";

const roles = [
  { value: "photographer", emoji: "📸", label: "Photographer", desc: "Showcase your work & get booked" },
  { value: "client", emoji: "🎯", label: "Client", desc: "Find & book photographers" },
  { value: "developer", emoji: "💻", label: "Developer", desc: "Build with us" },
] as const;

function LeadCaptureForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "" as "photographer" | "client" | "developer" | "",
    message: "",
  });
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.role) return;

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMsg(data.error || "Something went wrong");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Unable to connect. Please try again later.");
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-md rounded-xl border border-border/50 bg-card/80 backdrop-blur-md p-8"
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="rounded-full bg-green-500/10 p-3">
            <CheckCircle2 className="h-8 w-8 text-green-500" />
          </div>
          <h3 className="font-display text-xl font-semibold">You&apos;re on the list!</h3>
          <p className="font-body text-sm text-muted-foreground">
            We&apos;ll notify you the moment Snapzera launches. Keep an eye on your inbox.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-md space-y-4 rounded-xl border border-border/50 bg-card/80 backdrop-blur-md p-6 text-left"
    >
      {/* Name */}
      <div>
        <label htmlFor="lead-name" className="mb-1.5 block font-body text-sm font-medium text-foreground">
          Name
        </label>
        <input
          id="lead-name"
          type="text"
          required
          maxLength={255}
          placeholder="Your name"
          value={formData.name}
          onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
          className="w-full rounded-lg border border-border bg-background px-4 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition-colors"
        />
      </div>

      {/* Email */}
      <div>
        <label htmlFor="lead-email" className="mb-1.5 block font-body text-sm font-medium text-foreground">
          Email
        </label>
        <input
          id="lead-email"
          type="email"
          required
          maxLength={255}
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
          className="w-full rounded-lg border border-border bg-background px-4 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition-colors"
        />
      </div>

      {/* Role selector */}
      <div>
        <label className="mb-1.5 block font-body text-sm font-medium text-foreground">I am a…</label>
        <div className="grid gap-2">
          {roles.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setFormData((p) => ({ ...p, role: r.value }))}
              className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-all duration-200 ${
                formData.role === r.value
                  ? "border-foreground/40 bg-accent/60 shadow-[0_0_20px_hsl(0_0%_100%/0.04)]"
                  : "border-border/50 hover:border-border hover:bg-card"
              }`}
            >
              <span className="text-lg">{r.emoji}</span>
              <div>
                <p className="font-body text-sm font-medium text-foreground">{r.label}</p>
                <p className="font-body text-xs text-muted-foreground">{r.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Message */}
      <div>
        <label htmlFor="lead-message" className="mb-1.5 block font-body text-sm font-medium text-foreground">
          Message <span className="text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="lead-message"
          rows={3}
          maxLength={1000}
          placeholder="What excites you about Snapzera?"
          value={formData.message}
          onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
          className="w-full rounded-lg border border-border bg-background px-4 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition-colors resize-none"
        />
      </div>

      {/* Error */}
      <AnimatePresence>
        {status === "error" && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="font-body text-sm text-red-400"
          >
            {errorMsg}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Submit */}
      <button
        type="submit"
        disabled={status === "loading" || !formData.role}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-foreground px-6 py-3 font-body text-sm font-semibold text-background transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {status === "loading" ? "Submitting…" : "Join Early Access"}
      </button>
    </form>
  );
}

/* ═══════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════ */

export default function ComingSoonPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.97]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground/10">
      {/* ═══════ HERO ═══════ */}
      <section
        ref={heroRef}
        className="relative flex min-h-screen items-center justify-center overflow-hidden"
      >
        {/* Grid background */}
        <div className="absolute inset-0 opacity-[0.04]">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        {/* Radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(0_0%_20%/0.3),transparent_70%)]" />

        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="container relative z-10 px-4 text-center"
        >
          {/* Badge */}
          <motion.div
            variants={focusReveal}
            initial="hidden"
            animate="visible"
            className="mb-8 inline-flex"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border/50 px-4 py-2 font-body text-sm font-medium text-muted-foreground">
              <Sparkles className="h-4 w-4" />
              Coming Soon
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            variants={shutterReveal}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl font-bold leading-[1.1] tracking-tight md:text-7xl lg:text-8xl"
          >
            Photography,
            <br />
            <span className="text-gradient">Reimagined</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={focusReveal}
            initial="hidden"
            animate="visible"
            className="mx-auto mt-6 max-w-2xl font-body text-lg text-muted-foreground md:text-xl"
          >
            A platform that connects visionary photographers with clients who
            demand extraordinary. Something extraordinary is taking shape.
          </motion.p>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2, duration: 1 }}
            className="mt-20"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="mx-auto flex h-10 w-6 items-start justify-center rounded-full border-2 border-muted-foreground/30 pt-2"
            >
              <div className="h-2 w-1 rounded-full bg-muted-foreground/50" />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════ WHAT IS SNAPZERA ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-3xl text-center"
          >
            <motion.div variants={focusReveal}>
              <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 font-body text-xs font-medium text-secondary-foreground">
                <Camera className="h-3 w-3" />
                What is Snapzera?
              </span>
            </motion.div>

            <motion.h2
              variants={shutterReveal}
              className="font-display text-3xl font-bold tracking-tight md:text-5xl"
            >
              The Future of Photography, <span className="text-gradient">Connected</span>
            </motion.h2>

            <motion.p
              variants={focusReveal}
              className="mt-6 font-body text-lg leading-relaxed text-muted-foreground"
            >
              Snapzera bridges the gap between talented photographers and clients seeking
              extraordinary visual storytelling. Whether you&apos;re planning a wedding, launching
              a brand, or capturing life&apos;s moments — we connect you with the
              photographer who brings your vision to life.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto h-px max-w-xs bg-border" />

      {/* ═══════ FEATURES PREVIEW ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center"
          >
            <motion.h2
              variants={shutterReveal}
              className="font-display text-3xl font-bold tracking-tight md:text-5xl"
            >
              What&apos;s <span className="text-gradient">Coming</span>
            </motion.h2>
            <motion.p
              variants={focusReveal}
              className="mx-auto mt-4 max-w-xl font-body text-muted-foreground"
            >
              A suite of powerful features to transform how you experience photography.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature, i) => (
              <motion.div key={feature.title} custom={i} variants={fadeUp}>
                <div className="group h-full rounded-xl border border-border/50 bg-card/50 p-6 backdrop-blur-sm transition-colors hover:border-border hover:bg-card">
                  <div className="mb-4 inline-flex rounded-lg bg-secondary p-3 transition-colors group-hover:bg-accent">
                    <feature.icon className="h-6 w-6 text-foreground/70" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="mx-auto h-px max-w-xs bg-border" />

      {/* ═══════ PHOTOGRAPHER CTA ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-4xl"
          >
            <div className="grid gap-6 md:grid-cols-2">
              {/* Photographer card */}
              <motion.div custom={0} variants={fadeUp}>
                <div className="h-full rounded-xl border border-border/50 bg-card/50 p-8 backdrop-blur-sm">
                  <div className="mb-4 inline-flex rounded-full bg-secondary p-3">
                    <Camera className="h-6 w-6 text-foreground/70" />
                  </div>
                  <h3 className="font-display text-2xl font-bold">
                    Are You a <span className="text-gradient">Photographer?</span>
                  </h3>
                  <p className="mt-3 font-body text-muted-foreground">
                    Showcase your portfolio to thousands of potential clients.
                    Get discovered, manage bookings, and grow your photography business — all in one place.
                  </p>
                  <ul className="mt-4 space-y-2 font-body text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-foreground/50" />
                      Create a stunning portfolio
                    </li>
                    <li className="flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-foreground/50" />
                      Get booked by verified clients
                    </li>
                    <li className="flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-foreground/50" />
                      Manage your schedule effortlessly
                    </li>
                  </ul>
                </div>
              </motion.div>

              {/* Client card */}
              <motion.div custom={1} variants={fadeUp}>
                <div className="h-full rounded-xl border border-border/50 bg-card/50 p-8 backdrop-blur-sm">
                  <div className="mb-4 inline-flex rounded-full bg-secondary p-3">
                    <Heart className="h-6 w-6 text-foreground/70" />
                  </div>
                  <h3 className="font-display text-2xl font-bold">
                    Looking to <span className="text-gradient">Book?</span>
                  </h3>
                  <p className="mt-3 font-body text-muted-foreground">
                    Browse curated portfolios, read verified reviews, and book sessions
                    in minutes — not days. Your perfect photographer is one search away.
                  </p>
                  <ul className="mt-4 space-y-2 font-body text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-foreground/50" />
                      Explore local photographers
                    </li>
                    <li className="flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-foreground/50" />
                      Real reviews from real clients
                    </li>
                    <li className="flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-foreground/50" />
                      Instant booking confirmation
                    </li>
                  </ul>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto h-px max-w-xs bg-border" />

      {/* ═══════ DEVELOPER CTA ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-2xl"
          >
            <motion.div variants={focusReveal}>
              <div className="rounded-xl border border-border/50 bg-card/50 p-8 text-center backdrop-blur-sm md:p-12">
                <div className="mx-auto mb-6 inline-flex rounded-full bg-secondary p-4">
                  <Code2 className="h-8 w-8 text-foreground/70" />
                </div>
                <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
                  Want to Build This <span className="text-gradient">With Us?</span>
                </h2>
                <p className="mt-4 font-body text-muted-foreground">
                  Snapzera is an ambitious project and we&apos;re looking for passionate
                  developers, designers, and photography enthusiasts to join the
                  journey. If you love building beautiful products, let&apos;s talk.
                </p>
                <a
                  href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || "nilpatil319@gmail.com"}?subject=Snapzera%20Collaboration&body=Hi%2C%20I'd%20like%20to%20contribute%20to%20Snapzera.%0A%0AMy%20skills%3A%20`}
                  className="mt-8 inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 font-body text-sm font-medium text-foreground transition-colors hover:bg-accent"
                >
                  <Mail className="h-4 w-4" />
                  Get in Touch
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto h-px max-w-xs bg-border" />

      {/* ═══════ EARLY ACCESS FORM ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-2xl text-center"
          >
            <motion.div variants={focusReveal}>
              <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 font-body text-xs font-medium text-secondary-foreground">
                <Sparkles className="h-3 w-3" />
                Get Early Access
              </span>
            </motion.div>

            <motion.h2
              variants={shutterReveal}
              className="font-display text-3xl font-bold tracking-tight md:text-5xl"
            >
              Be the <span className="text-gradient">First</span> to Know
            </motion.h2>

            <motion.p
              variants={focusReveal}
              className="mt-4 font-body text-muted-foreground"
            >
              Join our early access list and be the first to experience Snapzera when
              we launch. Tell us who you are so we can tailor the experience for you.
            </motion.p>

            <motion.div variants={focusReveal} className="mt-8">
              <LeadCaptureForm />
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto h-px max-w-xs bg-border" />

      {/* ═══════ CONTACT ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-md text-center"
          >
            <motion.div variants={focusReveal}>
              <div className="mx-auto mb-6 inline-flex rounded-full bg-secondary p-4">
                <Send className="h-6 w-6 text-foreground/70" />
              </div>
            </motion.div>
            <motion.h2
              variants={shutterReveal}
              className="font-display text-2xl font-bold tracking-tight md:text-3xl"
            >
              Questions? Reach Out
            </motion.h2>
            <motion.div variants={focusReveal} className="mt-6">
              <a
                href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || "nilpatil319@gmail.com"}?subject=Snapzera%20Inquiry`}
                className="inline-flex items-center gap-2 font-body text-muted-foreground transition-colors hover:text-foreground"
              >
                <Mail className="h-4 w-4" />
                {process.env.NEXT_PUBLIC_CONTACT_EMAIL || "nilpatil319@gmail.com"}
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="border-t border-border/50 py-12">
        <div className="container px-4 text-center">
          <p className="font-display text-lg font-semibold tracking-tight">Snapzera</p>
          <p className="mt-2 font-body text-sm text-muted-foreground">
            Connecting visions with visionaries.
          </p>
          <p className="mt-4 font-body text-xs text-muted-foreground/60">
            &copy; {new Date().getFullYear()} Snapzera. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
