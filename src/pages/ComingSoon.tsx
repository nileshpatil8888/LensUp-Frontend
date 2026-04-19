import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import {
  Camera,
  Calendar,
  Film,
  Star,
  Users,
  MessageSquare,
  Mail,
  Eye,
  Sparkles,
  ArrowRight,
  Heart,
  Code2,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/* ── Cinematic animations (matching Index.tsx) ── */
const cinematicEase = [0.22, 1, 0.36, 1] as const;
type CinematicEase = [number, number, number, number];

const shutterReveal = {
  hidden: { clipPath: "inset(50% 0 50% 0)", opacity: 0 },
  visible: {
    clipPath: "inset(0% 0 0% 0)",
    opacity: 1,
    transition: { duration: 1.2, ease: cinematicEase as unknown as CinematicEase },
  },
};

const focusReveal = {
  hidden: { filter: "blur(12px)", opacity: 0, y: 30 },
  visible: {
    filter: "blur(0px)",
    opacity: 1,
    y: 0,
    transition: { duration: 1.4, ease: cinematicEase as unknown as CinematicEase },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: i * 0.12, ease: cinematicEase as unknown as CinematicEase },
  }),
};

/* ── Visitor Counter Hook ── */
function useVisitorCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const COUNTER_KEY = "snapzera_visited";
    const hasVisited = localStorage.getItem(COUNTER_KEY);

    const namespace = "snapzera";
    const key = "unique-visitors";

    const fetchCount = async (shouldIncrement: boolean) => {
      try {
        const endpoint = shouldIncrement
          ? `https://api.countapi.xyz/hit/${namespace}/${key}`
          : `https://api.countapi.xyz/get/${namespace}/${key}`;
        const res = await fetch(endpoint);
        const data = await res.json();
        if (typeof data.value === "number") {
          setCount(data.value);
        }
      } catch {
        // Fallback: show nothing if API is unreachable
        setCount(null);
      }
    };

    if (!hasVisited) {
      localStorage.setItem(COUNTER_KEY, "true");
      fetchCount(true);
    } else {
      fetchCount(false);
    }
  }, []);

  return count;
}

/* ── Features data ── */
const features = [
  {
    icon: Camera,
    title: "Browse Photographers",
    description: "Discover talented photographers in your area, explore portfolios, and find the perfect match for your vision.",
  },
  {
    icon: Calendar,
    title: "Seamless Booking",
    description: "Book sessions effortlessly with real-time availability, instant confirmations, and flexible scheduling.",
  },
  {
    icon: Film,
    title: "Reels & Stories",
    description: "Watch cinematic reels and behind-the-scenes stories from photographers to see their creative process.",
  },
  {
    icon: Star,
    title: "Verified Reviews",
    description: "Read authentic reviews from real clients to make confident decisions about your photography experience.",
  },
  {
    icon: Users,
    title: "Community Feed",
    description: "Join a vibrant community of photography enthusiasts. Share, inspire, and connect with fellow creatives.",
  },
  {
    icon: MessageSquare,
    title: "Direct Messaging",
    description: "Communicate directly with photographers. Discuss ideas, share mood boards, and plan your perfect shoot.",
  },
];

/* ── AnimatedCounter ── */
function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), value);
      setDisplay(current);
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return <span>{display.toLocaleString("en-IN")}</span>;
}

/* ── Lead Capture Form ── */
const LEAD_SERVICE_URL = import.meta.env.VITE_LEAD_SERVICE_URL || "http://localhost:8090";

function LeadCaptureForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "" as "photographer" | "client" | "developer" | "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.role) return;

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch(`${LEAD_SERVICE_URL}/api/leads`, {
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
      <Card className="mx-auto max-w-md border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="flex flex-col items-center gap-4 p-8">
          <div className="rounded-full bg-green-500/10 p-3">
            <CheckCircle2 className="h-8 w-8 text-green-500" />
          </div>
          <h3 className="font-display text-xl font-semibold">You're on the list!</h3>
          <p className="text-center font-body text-sm text-muted-foreground">
            We'll notify you as soon as SnapzEra launches. Stay tuned!
          </p>
        </CardContent>
      </Card>
    );
  }

  const roles = [
    { value: "photographer", label: "📸 Photographer", desc: "Showcase your work & get booked" },
    { value: "client", label: "🎯 Client", desc: "Find & book photographers" },
    { value: "developer", label: "💻 Developer", desc: "Build with us" },
  ] as const;

  return (
    <Card className="mx-auto max-w-md border-border/50 bg-card/50 backdrop-blur-sm">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label htmlFor="lead-name" className="mb-1.5 block font-body text-sm font-medium">
              Name
            </label>
            <Input
              id="lead-name"
              placeholder="Your name"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              required
              maxLength={255}
            />
          </div>

          <div>
            <label htmlFor="lead-email" className="mb-1.5 block font-body text-sm font-medium">
              Email
            </label>
            <Input
              id="lead-email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              required
              maxLength={255}
            />
          </div>

          <div>
            <label className="mb-1.5 block font-body text-sm font-medium">I am a...</label>
            <div className="grid gap-2">
              {roles.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, role: r.value }))}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                    formData.role === r.value
                      ? "border-primary bg-primary/5"
                      : "border-border/50 hover:border-border hover:bg-card"
                  }`}
                >
                  <span className="text-lg">{r.label.split(" ")[0]}</span>
                  <div>
                    <p className="font-body text-sm font-medium">{r.label.split(" ").slice(1).join(" ")}</p>
                    <p className="font-body text-xs text-muted-foreground">{r.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="lead-message" className="mb-1.5 block font-body text-sm font-medium">
              Message <span className="text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id="lead-message"
              placeholder="What excites you about SnapzEra?"
              value={formData.message}
              onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
              rows={3}
              maxLength={1000}
            />
          </div>

          {status === "error" && (
            <p className="font-body text-sm text-red-500">{errorMsg}</p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full gap-2"
            disabled={status === "loading" || !formData.role}
          >
            {status === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {status === "loading" ? "Submitting..." : "Join Early Access"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

/* ── Main Component ── */
export default function ComingSoon() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const visitorCount = useVisitorCount();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ═══════ HERO ═══════ */}
      <section
        ref={heroRef}
        className="relative flex min-h-screen items-center justify-center overflow-hidden"
      >
        {/* Animated background grid */}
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

        <motion.div style={{ opacity: heroOpacity }} className="container relative z-10 px-4 text-center">
          {/* Badge */}
          <motion.div
            variants={focusReveal}
            initial="hidden"
            animate="visible"
            className="mb-8 inline-flex"
          >
            <Badge variant="outline" className="gap-2 px-4 py-2 text-sm font-medium border-border/50">
              <Sparkles className="h-4 w-4" />
              Under Construction
            </Badge>
          </motion.div>

          {/* Title */}
          <motion.h1
            variants={shutterReveal}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl font-bold leading-tight tracking-tight md:text-7xl lg:text-8xl"
          >
            Something Amazing
            <br />
            is <span className="text-gradient">Brewing</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={focusReveal}
            initial="hidden"
            animate="visible"
            className="mx-auto mt-6 max-w-2xl font-body text-lg text-muted-foreground md:text-xl"
          >
            SnapzEra is reimagining how you discover, connect with, and book photographers.
            A platform built for creatives, by creatives.
          </motion.p>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2, duration: 1 }}
            className="mt-16"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="mx-auto h-10 w-6 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center pt-2"
            >
              <div className="h-2 w-1 rounded-full bg-muted-foreground/50" />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════ ABOUT PRODUCT ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-3xl text-center"
          >
            <motion.div variants={focusReveal}>
              <Badge variant="secondary" className="mb-6">
                <Camera className="mr-2 h-3 w-3" />
                What is SnapzEra?
              </Badge>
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
              SnapzEra bridges the gap between talented photographers and clients looking for the
              perfect visual storytelling. Whether you're planning a wedding, launching a brand, or
              capturing life's moments — we connect you with photographers who bring your vision to life.
            </motion.p>
          </motion.div>

          {/* Value props */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mt-16 grid gap-6 md:grid-cols-3"
          >
            {[
              {
                icon: Camera,
                title: "For Clients",
                text: "Browse curated portfolios, read verified reviews, and book sessions in minutes — not days.",
              },
              {
                icon: Film,
                title: "For Photographers",
                text: "Showcase your work, build your brand, get discovered by clients, and manage bookings effortlessly.",
              },
              {
                icon: Heart,
                title: "For Everyone",
                text: "A community-driven feed of stunning photography, reels, and creative inspiration.",
              },
            ].map((item, i) => (
              <motion.div key={item.title} custom={i} variants={fadeUp}>
                <Card className="h-full border-border/50 bg-card/50 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <item.icon className="mb-4 h-8 w-8 text-muted-foreground" />
                    <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 font-body text-sm text-muted-foreground">{item.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <Separator className="mx-auto max-w-xs" />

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
              What's <span className="text-gradient">Coming</span>
            </motion.h2>
            <motion.p
              variants={focusReveal}
              className="mx-auto mt-4 max-w-xl font-body text-muted-foreground"
            >
              We're crafting a suite of powerful features to transform how you experience photography.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature, i) => (
              <motion.div key={feature.title} custom={i} variants={fadeUp}>
                <Card className="group h-full border-border/50 bg-card/50 backdrop-blur-sm transition-colors hover:border-border hover:bg-card">
                  <CardContent className="p-6">
                    <div className="mb-4 inline-flex rounded-lg bg-secondary p-3 transition-colors group-hover:bg-accent">
                      <feature.icon className="h-6 w-6 text-foreground/70" />
                    </div>
                    <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <Separator className="mx-auto max-w-xs" />

      {/* ═══════ VISITOR COUNTER ═══════ */}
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
                <Eye className="h-8 w-8 text-foreground/70" />
              </div>
            </motion.div>

            <motion.h2
              variants={shutterReveal}
              className="font-display text-3xl font-bold tracking-tight md:text-4xl"
            >
              You're Not Alone
            </motion.h2>

            <motion.div variants={focusReveal} className="mt-8">
              {visitorCount !== null ? (
                <div>
                  <p className="font-display text-6xl font-bold tracking-tight md:text-7xl">
                    <AnimatedCounter value={visitorCount} />
                  </p>
                  <p className="mt-3 font-body text-muted-foreground">
                    unique visitors are excited about SnapzEra
                  </p>
                </div>
              ) : (
                <div>
                  <div className="mx-auto h-16 w-40 animate-pulse rounded-lg bg-secondary" />
                  <p className="mt-3 font-body text-sm text-muted-foreground">
                    Loading visitor count...
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Separator className="mx-auto max-w-xs" />

      {/* ═══════ EARLY ACCESS / LEAD CAPTURE ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-2xl text-center"
          >
            <motion.div variants={focusReveal}>
              <Badge variant="secondary" className="mb-6">
                <Sparkles className="mr-2 h-3 w-3" />
                Get Early Access
              </Badge>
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
              Join our early access list and be the first to experience SnapzEra when we launch.
              Tell us who you are so we can tailor the experience for you.
            </motion.p>

            <motion.div variants={focusReveal} className="mt-8">
              {import.meta.env.VITE_ENABLE_LEAD_CAPTURE === "true" ? (
                <LeadCaptureForm />
              ) : (
                <Button asChild size="lg" className="gap-2">
                  <a
                    href="mailto:nilpatil319@gmail.com?subject=SnapzEra%20Early%20Access&body=Hi%2C%20I'd%20like%20early%20access%20to%20SnapzEra.%0A%0A"
                  >
                    <Mail className="h-4 w-4" />
                    Request Early Access
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Separator className="mx-auto max-w-xs" />

      {/* ═══════ WORK WITH US ═══════ */}
      <section className="py-24 md:py-32">
        <div className="container px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="mx-auto max-w-2xl"
          >
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-8 text-center md:p-12">
                <motion.div variants={focusReveal}>
                  <div className="mx-auto mb-6 inline-flex rounded-full bg-secondary p-4">
                    <Code2 className="h-8 w-8 text-foreground/70" />
                  </div>
                </motion.div>

                <motion.h2
                  variants={shutterReveal}
                  className="font-display text-3xl font-bold tracking-tight md:text-4xl"
                >
                  Want to Build This <span className="text-gradient">With Us?</span>
                </motion.h2>

                <motion.p
                  variants={focusReveal}
                  className="mt-4 font-body text-muted-foreground"
                >
                  SnapzEra is an ambitious project and we're looking for passionate developers,
                  designers, and photography enthusiasts to join the journey. If you love building
                  beautiful products, let's talk.
                </motion.p>

                <motion.div variants={focusReveal} className="mt-8">
                  <Button asChild variant="outline" size="lg" className="gap-2">
                    <a
                      href="mailto:nilpatil319@gmail.com?subject=SnapzEra%20Collaboration&body=Hi%2C%20I'd%20like%20to%20contribute%20to%20SnapzEra.%0A%0AMy%20skills%3A%20"
                    >
                      <Mail className="h-4 w-4" />
                      Get in Touch
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="border-t border-border/50 py-12">
        <div className="container px-4 text-center">
          <p className="font-display text-lg font-semibold tracking-tight">SnapzEra</p>
          <p className="mt-2 font-body text-sm text-muted-foreground">
            Connecting visions with visionaries.
          </p>
          <p className="mt-4 font-body text-xs text-muted-foreground/60">
            &copy; {new Date().getFullYear()} SnapzEra. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
