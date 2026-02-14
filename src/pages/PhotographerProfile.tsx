import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Star, Camera, MessageCircle, Calendar, UserPlus, UserCheck, Users, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { photographers } from "@/data/photographers";

import categoryWedding from "@/assets/category-wedding.jpg";
import categoryFashion from "@/assets/category-fashion.jpg";
import categoryCorporate from "@/assets/category-corporate.jpg";
import categoryFood from "@/assets/category-food.jpg";

const samplePortfolio = [categoryWedding, categoryFashion, categoryCorporate, categoryFood];

const FollowButton = React.forwardRef<HTMLDivElement>((_, ref) => {
  const [following, setFollowing] = useState(false);
  return (
    <div ref={ref}>
      <Button
        onClick={() => setFollowing(!following)}
        className={`w-full font-body font-medium ${
          following
            ? "bg-secondary text-foreground hover:bg-secondary/80"
            : "bg-primary text-primary-foreground hover:opacity-90"
        }`}
      >
        {following ? <><UserCheck className="mr-2 h-4 w-4" /> Following</> : <><UserPlus className="mr-2 h-4 w-4" /> Follow</>}
      </Button>
    </div>
  );
});
FollowButton.displayName = "FollowButton";

const PhotographerProfile = () => {
  const { id } = useParams();
  const photographer = photographers.find((p) => p.id === id);

  if (!photographer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="font-display text-2xl text-foreground">Photographer not found</h1>
          <Link to="/browse" className="mt-4 inline-block font-body text-primary hover:underline">
            ← Back to browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container">
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to search
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            {/* Profile sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <div className="aspect-square overflow-hidden">
                  <img src={photographer.image} alt={photographer.name} className="h-full w-full object-cover" />
                </div>
                <div className="p-6">
                  <h1 className="font-display text-2xl font-bold text-foreground">{photographer.name}</h1>
                  <p className="mt-1 font-body text-sm text-primary">{photographer.specialty}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span className="font-body text-sm">{photographer.location}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="font-body text-sm font-medium text-foreground">{photographer.rating}</span>
                    <span className="font-body text-xs text-muted-foreground">({photographer.reviewCount} reviews)</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {photographer.categories.map((cat) => (
                      <Badge key={cat} variant="secondary" className="font-body text-xs">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                  {/* Followers / Following */}
                  <div className="mt-5 flex items-center justify-around border-t border-b border-border py-3">
                    <button className="flex flex-col items-center gap-0.5 hover:text-primary transition-colors">
                      <span className="font-display text-lg font-bold text-foreground">12.4K</span>
                      <span className="font-body text-xs text-muted-foreground">Followers</span>
                    </button>
                    <button className="flex flex-col items-center gap-0.5 hover:text-primary transition-colors">
                      <span className="font-display text-lg font-bold text-foreground">248</span>
                      <span className="font-body text-xs text-muted-foreground">Following</span>
                    </button>
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-display text-lg font-bold text-foreground">86</span>
                      <span className="font-body text-xs text-muted-foreground">Posts</span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-sm text-muted-foreground">Starting at</span>
                      <span className="font-display text-xl font-bold text-foreground">{photographer.priceRange}</span>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-3">
                    <Link to={`/book/${photographer.id}`}>
                      <Button className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90">
                        <Calendar className="mr-2 h-4 w-4" />
                        Book Now
                      </Button>
                    </Link>
                    <FollowButton />
                    <Link to={`/collab/${photographer.id}`}>
                      <Button variant="outline" className="w-full border-border font-body text-foreground hover:bg-secondary">
                        <Handshake className="mr-2 h-4 w-4" />
                        Collab Request
                      </Button>
                    </Link>
                    <Button variant="outline" className="border-border font-body text-foreground hover:bg-secondary">
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Send Message
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Main content */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2"
            >
              {/* About */}
              <div>
                <h2 className="font-display text-xl font-semibold text-foreground">About</h2>
                <p className="mt-3 font-body leading-relaxed text-muted-foreground">{photographer.bio}</p>
              </div>

              {/* Portfolio */}
              <div className="mt-10">
                <div className="flex items-center gap-2">
                  <Camera className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-xl font-semibold text-foreground">Portfolio</h2>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {samplePortfolio.map((img, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="group aspect-[4/3] overflow-hidden rounded-lg"
                    >
                      <img
                        src={img}
                        alt={`Portfolio ${i + 1}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Reviews */}
              <div className="mt-10">
                <h2 className="font-display text-xl font-semibold text-foreground">Reviews</h2>
                <div className="mt-5 space-y-4">
                  {[
                    { name: "Ananya R.", text: "Captured our Sangeet and Mehendi so beautifully! Every frame is a masterpiece.", rating: 5 },
                    { name: "Vikram S.", text: "Incredible work on our destination wedding in Udaipur. Highly recommend!", rating: 5 },
                  ].map((review) => (
                    <div key={review.name} className="rounded-lg border border-border bg-card p-5">
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">"{review.text}"</p>
                      <p className="mt-2 font-body text-xs font-medium text-foreground">— {review.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PhotographerProfile;
