import photographer1 from "@/assets/photographer-1.jpg";
import photographer2 from "@/assets/photographer-2.jpg";
import photographer3 from "@/assets/photographer-3.jpg";

export interface Photographer {
  id: string;
  name: string;
  specialty: string;
  location: string;
  rating: number;
  reviewCount: number;
  priceRange: string;
  image: string;
  bio: string;
  categories: string[];
  portfolio: string[];
}

export const photographers: Photographer[] = [
  {
    id: "sofia-chen",
    name: "Sofia Chen",
    specialty: "Wedding & Editorial",
    location: "New York, NY",
    rating: 4.9,
    reviewCount: 127,
    priceRange: "$300–$800",
    image: photographer1,
    bio: "Award-winning photographer specializing in candid wedding moments and editorial fashion. Published in Vogue and Harper's Bazaar.",
    categories: ["Wedding", "Fashion", "Editorial"],
    portfolio: [],
  },
  {
    id: "james-hartwell",
    name: "James Hartwell",
    specialty: "Portrait & Corporate",
    location: "Los Angeles, CA",
    rating: 4.8,
    reviewCount: 93,
    priceRange: "$200–$600",
    image: photographer2,
    bio: "Cinematic portrait photographer with 10+ years experience in corporate and lifestyle photography. Trusted by Fortune 500 companies.",
    categories: ["Portrait", "Corporate", "Lifestyle"],
    portfolio: [],
  },
  {
    id: "mei-tanaka",
    name: "Mei Tanaka",
    specialty: "Food & Product",
    location: "San Francisco, CA",
    rating: 4.9,
    reviewCount: 84,
    priceRange: "$250–$700",
    image: photographer3,
    bio: "Creative food and product photographer bringing brands to life through stunning visual storytelling. Featured in Bon Appétit.",
    categories: ["Food", "Product", "Lifestyle"],
    portfolio: [],
  },
];
