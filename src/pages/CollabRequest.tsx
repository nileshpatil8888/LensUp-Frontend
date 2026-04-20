import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import RedirectOverlay from "@/components/RedirectOverlay";
import { ArrowLeft, Calendar, Clock, Handshake, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import photographerService from "@/services/photographer.service";
import messagingService from "@/services/messaging.service";
import { PhotographerCardResponse, Category } from "@/types/photographer.types";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { COLLAB_TYPES, CITIES } from "@/constants";
import { createLogger } from "@/lib/logger";

const log = createLogger("CollabRequest");
const collabTypes = COLLAB_TYPES;

const formatCategory = (category: Category) => {
  return category.replace(/_/g, " ").split(" ").map(word =>
    word.charAt(0) + word.slice(1).toLowerCase()
  ).join(" ");
};

const CollabRequest = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [photographer, setPhotographer] = useState<PhotographerCardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Controlled form state
  const [form, setForm] = useState({
    yourName: user ? `${user.firstName} ${user.lastName}`.trim() : "",
    specialty: "",
    collabType: "",
    eventDate: "",
    duration: "",
    city: "",
    compensation: "",
    details: "",
    portfolio: "",
  });

  const setField = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  useEffect(() => {
    const fetchPhotographer = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await photographerService.getPhotographerById(id);
        setPhotographer(data);
      } catch (err) {
        log.error("Failed to fetch photographer", err);
        toast({ title: "Error", description: "Could not load photographer details.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchPhotographer();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!photographer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-body text-muted-foreground">Photographer not found.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <RedirectOverlay
        active={true}
        message="Collab Request Sent!"
        subMessage={`Your collaboration request has been sent to ${photographer.name}. Redirecting to messages…`}
        to="/messages"
        delay={2200}
        icon="success"
      />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to send a collab request.", variant: "destructive" });
      navigate("/signin");
      return;
    }
    if (!form.collabType || !form.eventDate || !form.details.trim()) {
      toast({ title: "Missing fields", description: "Please fill in collaboration type, date, and project details.", variant: "destructive" });
      return;
    }

    const photographerUserId = String(photographer!.userId);

    try {
      setSubmitting(true);
      const conversation = await messagingService.getOrCreateConversation(photographerUserId);

      const lines: string[] = [
        `🤝 Collaboration Request`,
        ``,
        `From: ${form.yourName}${form.specialty ? ` — ${form.specialty}` : ""}`,
        `Type: ${form.collabType}`,
        `Date: ${form.eventDate}`,
        form.duration ? `Duration: ${form.duration}` : null,
        form.city ? `City: ${form.city}` : null,
        form.compensation ? `Compensation: ${form.compensation}` : null,
        form.portfolio ? `Portfolio: ${form.portfolio}` : null,
        ``,
        `Details:`,
        form.details.trim(),
      ].filter((l): l is string => l !== null);

      await messagingService.sendMessage(conversation.id, lines.join("\n"));
      log.info("Collab request sent", { photographerUserId, collabType: form.collabType });
      setSubmitted(true);
    } catch (err: any) {
      log.error("Failed to send collab request", err);
      const msg = err.response?.data?.message || "Failed to send request. Please try again.";
      toast({ title: "Send Failed", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container max-w-2xl">
          <Link
            to={`/photographer/${id}`}
            className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Back to profile
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <div className="flex items-center gap-2">
              <Handshake className="h-6 w-6 text-primary" />
              <h1 className="font-display text-3xl font-bold text-foreground">
                Collaborate with <span className="text-gradient">{photographer.name}</span>
              </h1>
            </div>
            <p className="mt-2 font-body text-muted-foreground">
              {photographer.categories.length > 0 ? formatCategory(photographer.categories[0]) : "Photography"} · {photographer.city}, {photographer.state}
            </p>
          </motion.div>

          <div className="mt-6 rounded-lg border border-border bg-card/50 p-4">
            <p className="font-body text-sm text-muted-foreground">
              💡 <strong className="text-foreground">Photographer-to-Photographer Collab:</strong> Request {photographer.name} as a second shooter, assistant, or co-shoot partner for your upcoming projects.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground">Your Name</Label>
                <Input
                  placeholder="Full name"
                  value={form.yourName}
                  onChange={setField("yourName")}
                  className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground">Your Specialty</Label>
                <Input
                  placeholder="e.g. Wedding Photography"
                  value={form.specialty}
                  onChange={setField("specialty")}
                  className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground">Collaboration Type <span className="text-red-400">*</span></Label>
                <Select value={form.collabType} onValueChange={(v) => setForm(prev => ({ ...prev, collabType: v }))}>
                  <SelectTrigger className="bg-card border-border text-foreground">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {collabTypes.map((t) => (
                      <SelectItem key={t} value={t.toLowerCase()}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Event/Shoot Date <span className="text-red-400">*</span>
                </Label>
                <Input
                  type="date"
                  value={form.eventDate}
                  onChange={setField("eventDate")}
                  min={new Date().toISOString().split("T")[0]}
                  className="bg-card border-border text-foreground"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> Duration</Label>
                <Select value={form.duration} onValueChange={(v) => setForm(prev => ({ ...prev, duration: v }))}>
                  <SelectTrigger className="bg-card border-border text-foreground">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Half day">Half day</SelectItem>
                    <SelectItem value="Full day">Full day</SelectItem>
                    <SelectItem value="Multi-day">Multi-day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground">City</Label>
                <Select value={form.city} onValueChange={(v) => setForm(prev => ({ ...prev, city: v }))}>
                  <SelectTrigger className="bg-card border-border text-foreground">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {[...CITIES, "Other"].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Compensation Offered</Label>
              <Input
                placeholder="e.g. ₹10,000/day or revenue share"
                value={form.compensation}
                onChange={setField("compensation")}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Project Details <span className="text-red-400">*</span></Label>
              <Textarea
                placeholder="Describe the shoot — type of event, your vision, equipment needed, what you need from the collaborator…"
                rows={4}
                value={form.details}
                onChange={setField("details")}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Your Portfolio Link</Label>
              <Input
                placeholder="https://yourportfolio.com or Instagram handle"
                value={form.portfolio}
                onChange={setField("portfolio")}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90"
            >
              {submitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending…</>
              ) : (
                <><Handshake className="mr-2 h-4 w-4" /> Send Collab Request</>
              )}
            </Button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CollabRequest;
