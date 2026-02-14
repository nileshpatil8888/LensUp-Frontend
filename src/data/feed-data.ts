import photographer1 from "@/assets/photographer-1.jpg";
import photographer2 from "@/assets/photographer-2.jpg";
import photographer3 from "@/assets/photographer-3.jpg";
import categoryWedding from "@/assets/category-wedding.jpg";
import categoryFashion from "@/assets/category-fashion.jpg";
import categoryCorporate from "@/assets/category-corporate.jpg";
import categoryFood from "@/assets/category-food.jpg";

export interface FeedPost {
  id: string;
  photographer: {
    id: string;
    name: string;
    avatar: string;
    location: string;
    specialty: string;
    isFollowing: boolean;
    followersCount: number;
  };
  image: string;
  caption: string;
  category: string;
  likes: number;
  comments: number;
  bookmarks: number;
  isLiked: boolean;
  isBookmarked: boolean;
  timeAgo: string;
  priceRange: string;
}

export interface Reel {
  id: string;
  photographer: {
    id: string;
    name: string;
    avatar: string;
    isFollowing: boolean;
  };
  thumbnail: string;
  caption: string;
  category: string;
  likes: number;
  comments: number;
  shares: number;
  views: string;
  isLiked: boolean;
  sound: string;
}

export const feedPosts: FeedPost[] = [
  {
    id: "post-1",
    photographer: {
      id: "arjun-mehta",
      name: "Arjun Mehta",
      avatar: photographer1,
      location: "Mumbai, Maharashtra",
      specialty: "Wedding & Pre-Wedding",
      isFollowing: true,
      followersCount: 18400,
    },
    image: categoryWedding,
    caption: "Sangeet night vibes at The Taj 🌅✨ Every shaadi tells a unique story — this one was pure magic. Booking for winter wedding season 2026! #IndianWedding #SangeetNight",
    category: "Wedding",
    likes: 2842,
    comments: 156,
    bookmarks: 324,
    isLiked: false,
    isBookmarked: false,
    timeAgo: "2h ago",
    priceRange: "₹50,000–₹1,50,000",
  },
  {
    id: "post-2",
    photographer: {
      id: "priya-sharma",
      name: "Priya Sharma",
      avatar: photographer2,
      location: "Delhi NCR",
      specialty: "Portrait & Fashion",
      isFollowing: false,
      followersCount: 12700,
    },
    image: categoryCorporate,
    caption: "Corporate headshot series for a Gurgaon startup 💼 Clean, professional, and authentic. DM for corporate packages! #CorporatePhotography #Delhi",
    category: "Corporate",
    likes: 937,
    comments: 43,
    bookmarks: 87,
    isLiked: true,
    isBookmarked: false,
    timeAgo: "5h ago",
    priceRange: "₹15,000–₹40,000",
  },
  {
    id: "post-3",
    photographer: {
      id: "rohan-iyer",
      name: "Rohan Iyer",
      avatar: photographer3,
      location: "Bangalore, Karnataka",
      specialty: "Food & Product",
      isFollowing: true,
      followersCount: 21200,
    },
    image: categoryFood,
    caption: "Behind the scenes of today's restaurant menu shoot at a Koramangala café 🍽️📸 Styling + lighting + patience = perfection. Booking food shoots for March! #FoodPhotography #Bangalore",
    category: "Food",
    likes: 1803,
    comments: 109,
    bookmarks: 434,
    isLiked: false,
    isBookmarked: true,
    timeAgo: "8h ago",
    priceRange: "₹20,000–₹60,000",
  },
  {
    id: "post-4",
    photographer: {
      id: "arjun-mehta",
      name: "Arjun Mehta",
      avatar: photographer1,
      location: "Mumbai, Maharashtra",
      specialty: "Wedding & Pre-Wedding",
      isFollowing: true,
      followersCount: 18400,
    },
    image: categoryFashion,
    caption: "Pre-wedding shoot in Udaipur 🏰 When heritage meets romance. Now accepting destination pre-wedding bookings! #PreWedding #Udaipur #DestinationWedding",
    category: "Pre-Wedding",
    likes: 3100,
    comments: 242,
    bookmarks: 589,
    isLiked: true,
    isBookmarked: false,
    timeAgo: "1d ago",
    priceRange: "₹75,000–₹2,00,000",
  },
];

export const reels: Reel[] = [
  {
    id: "reel-1",
    photographer: { id: "arjun-mehta", name: "Arjun Mehta", avatar: photographer1, isFollowing: true },
    thumbnail: categoryWedding,
    caption: "The Haldi ceremony that made everyone cry 😭💛 #HaldiCeremony #IndianWedding #WeddingPhotography",
    category: "Wedding",
    likes: 8200,
    comments: 387,
    shares: 612,
    views: "1.2L",
    isLiked: false,
    sound: "Original Audio — Arjun Mehta",
  },
  {
    id: "reel-2",
    photographer: { id: "priya-sharma", name: "Priya Sharma", avatar: photographer2, isFollowing: false },
    thumbnail: categoryCorporate,
    caption: "How I shoot portraits in natural light ⚡️ #PhotographyTips #BTS #IndianPhotographer",
    category: "Tutorial",
    likes: 12900,
    comments: 632,
    shares: 1800,
    views: "3.5L",
    isLiked: true,
    sound: "Trending Audio — Bollywood Beats",
  },
  {
    id: "reel-3",
    photographer: { id: "rohan-iyer", name: "Rohan Iyer", avatar: photographer3, isFollowing: true },
    thumbnail: categoryFood,
    caption: "POV: Shooting biryani steam at 4 AM 🍛😤 #FoodPhotography #IndianFood #BehindTheScenes",
    category: "Food",
    likes: 22600,
    comments: 1290,
    shares: 3300,
    views: "8.2L",
    isLiked: false,
    sound: "Original Audio — Rohan Iyer",
  },
  {
    id: "reel-4",
    photographer: { id: "arjun-mehta", name: "Arjun Mehta", avatar: photographer1, isFollowing: true },
    thumbnail: categoryFashion,
    caption: "Mehendi to Reception — Complete wedding journey ✨ #IndianBride #WeddingCinema",
    category: "Wedding",
    likes: 15700,
    comments: 845,
    shares: 2190,
    views: "5.1L",
    isLiked: false,
    sound: "Original Audio — Arjun Mehta",
  },
];

export interface SuggestedUser {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  followersCount: number;
  isFollowing: boolean;
  mutualFollowers: number;
}

export const suggestedUsers: SuggestedUser[] = [
  { id: "priya-sharma", name: "Priya Sharma", avatar: photographer2, specialty: "Portrait & Fashion", followersCount: 12700, isFollowing: false, mutualFollowers: 5 },
  { id: "rohan-iyer", name: "Rohan Iyer", avatar: photographer3, specialty: "Food & Product", followersCount: 21200, isFollowing: false, mutualFollowers: 8 },
];
