import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, IndianRupee, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { photographers } from "@/data/photographers";

const eventTypes = ["Wedding", "Pre-Wedding", "Sangeet", "Haldi", "Mehendi", "Reception", "Engagement", "Portrait", "Corporate", "Product", "Food", "Fashion", "Birthday", "Baby Shower", "Maternity", "Other"];

const BookingRequest = () => {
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
              <Send className="h-7 w-7 text-primary-foreground" />
            </div>
            <h1 className="mt-6 font-display text-3xl font-bold text-foreground">Booking Sent!</h1>
            <p className="mt-3 font-body text-muted-foreground">
              Your request has been sent to {photographer.name}. You'll receive a response within 24 hours.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link to="/bookings">
                <Button className="bg-gradient-warm font-body text-primary-foreground">View My Bookings</Button>
              </Link>
              <Link to="/browse">
                <Button variant="outline" className="border-border font-body text-foreground">Browse More</Button>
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
            <h1 className="font-display text-3xl font-bold text-foreground">
              Book <span className="text-gradient">{photographer.name}</span>
            </h1>
            <p className="mt-2 font-body text-muted-foreground">
              {photographer.specialty} · {photographer.location} · Starting at {photographer.priceRange}
            </p>
          </motion.div>

          <form
            onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
            className="mt-8 space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground">Your Name</Label>
                <Input placeholder="Full name" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground">Email</Label>
                <Input type="email" placeholder="you@email.com" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground">Phone Number</Label>
                <Input type="tel" placeholder="+91 98765 43210" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Event Date</Label>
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
                    <SelectItem value="1-2">1–2 hours</SelectItem>
                    <SelectItem value="3-4">3–4 hours</SelectItem>
                    <SelectItem value="half">Half day (5–6 hours)</SelectItem>
                    <SelectItem value="full">Full day (8+ hours)</SelectItem>
                    <SelectItem value="multi">Multi-day event</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="font-body text-foreground">Event Type</Label>
                <Select>
                  <SelectTrigger className="bg-card border-border text-foreground">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((t) => (
                      <SelectItem key={t} value={t.toLowerCase()}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="font-body text-foreground flex items-center gap-1"><IndianRupee className="h-3 w-3" /> Budget Range</Label>
                <Select>
                  <SelectTrigger className="bg-card border-border text-foreground">
                    <SelectValue placeholder="Select budget" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="under-15k">Under ₹15,000</SelectItem>
                    <SelectItem value="15k-50k">₹15,000 – ₹50,000</SelectItem>
                    <SelectItem value="50k-1l">₹50,000 – ₹1,00,000</SelectItem>
                    <SelectItem value="1l-plus">₹1,00,000+</SelectItem>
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
              <Label className="font-body text-foreground">Venue / Location</Label>
              <Input placeholder="Venue name or full address" className="bg-card border-border text-foreground placeholder:text-muted-foreground" />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-foreground">Message</Label>
              <Textarea
                placeholder="Tell the photographer about your event — number of guests, special requirements, theme, etc."
                rows={4}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <Button type="submit" className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90">
              <Send className="mr-2 h-4 w-4" /> Send Booking Request
            </Button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BookingRequest;
