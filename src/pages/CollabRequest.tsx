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
import { PhotographerCardResponse, Category } from "@/types/photographer.types";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const collabTypes = ["Second Shooter", "Assistant Photographer", "Co-Shoot Partner", "Drone Operator", "Videographer", "Photo Editor", "Lighting Assistant", "Other"];

const formatCategory = (category: Category) => {
  return category.replace(/_/g, " ").split(" ").map(word =>
    word.charAt(0) + word.slice(1).toLowerCase()
  ).join(" ");
};

const CollabRequest = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [photographer, setPhotographer] = useState<PhotographerCardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchPhotographer = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await photographerService.getPhotographerById(id);
        setPhotographer(data);
      } catch (err) {
        console.error('Failed to fetch photographer:', err);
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
        subMessage={`Your collaboration request has been sent to ${photographer.name}. Redirecting…`}
        to="/browse"
        delay={2200}
        icon="success"
      />
    );
  }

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

          <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
            <p className="font-body text-xs text-amber-600 dark:text-amber-400">
              ⚡ <strong>Preview feature:</strong> Collaboration requests are in development. Your request will be queued and sent once the service launches.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast({ title: "Request queued", description: `Collaboration request for ${photographer.name} will be sent when the service launches.` });
              setSubmitted(true);
            }}
            className="mt-6 space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground">Your Name</Label>
                <Input
                  placeholder="Full name"
                  defaultValue={user ? `${user.firstName} ${user.lastName}`.trim() : ''}
                  className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground">Your Specialty</Label>
                <Input placeholder="e.g. Wedding Photography" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground">Collaboration Type</Label>
                <Select>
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
                <Label className="font-body text-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Event/Shoot Date</Label>
                <Input type="date" className="bg-card border-border text-foreground" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> Duration</Label>
                <Select>
                  <SelectTrigger className="bg-card border-border text-foreground">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="half">Half day</SelectItem>
                    <SelectItem value="full">Full day</SelectItem>
                    <SelectItem value="multi">Multi-day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground">City</Label>
                <Select>
                  <SelectTrigger className="bg-card border-border text-foreground">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Mumbai", "Delhi NCR", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Jaipur", "Pune", "Goa", "Udaipur", "Other"].map((c) => (
                      <SelectItem key={c} value={c.toLowerCase()}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Compensation Offered</Label>
              <Input placeholder="e.g. ₹10,000/day or revenue share" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Project Details</Label>
              <Textarea
                placeholder="Describe the shoot — type of event, your vision, equipment needed, what you need from the collaborator…"
                rows={4}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Your Portfolio Link</Label>
              <Input placeholder="https://yourportfolio.com or Instagram handle" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
            </div>

            <Button type="submit" className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90">
              <Handshake className="mr-2 h-4 w-4" /> Send Collab Request
            </Button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CollabRequest;
