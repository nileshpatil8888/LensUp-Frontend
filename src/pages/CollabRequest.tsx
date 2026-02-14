import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Handshake, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { photographers } from "@/data/photographers";

const collabTypes = ["Second Shooter", "Assistant Photographer", "Co-Shoot Partner", "Drone Operator", "Videographer", "Photo Editor", "Lighting Assistant", "Other"];

const CollabRequest = () => {
  const { id } = useParams();
  const photographer = photographers.find((p) => p.id === id);
  const [submitted, setSubmitted] = useState(false);

  if (!photographer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-body text-muted-foreground">Photographer not found.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[80vh] items-center justify-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-warm">
              <Handshake className="h-7 w-7 text-primary-foreground" />
            </div>
            <h1 className="mt-6 font-display text-3xl font-bold text-foreground">Collab Request Sent!</h1>
            <p className="mt-3 font-body text-muted-foreground">
              Your collaboration request has been sent to {photographer.name}. They'll respond within 24 hours.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link to="/browse">
                <Button className="bg-gradient-warm font-body text-primary-foreground">Browse More Photographers</Button>
              </Link>
              <Link to={`/photographer/${id}`}>
                <Button variant="outline" className="border-border font-body text-foreground">Back to Profile</Button>
              </Link>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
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
              {photographer.specialty} · {photographer.location}
            </p>
          </motion.div>

          <div className="mt-6 rounded-lg border border-border bg-card/50 p-4">
            <p className="font-body text-sm text-muted-foreground">
              💡 <strong className="text-foreground">Photographer-to-Photographer Collab:</strong> Request {photographer.name} as a second shooter, assistant, or co-shoot partner for your upcoming projects.
            </p>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
            className="mt-6 space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground">Your Name</Label>
                <Input placeholder="Full name" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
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
