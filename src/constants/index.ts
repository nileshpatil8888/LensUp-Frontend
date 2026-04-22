/**
 * Shared constants for categories, cities, event types, etc.
 * Single source of truth — all components should import from here.
 */

/* ── Categories / Specialties ─────────────────────────────────── */

export const CATEGORIES = [
  { value: "WEDDING", label: "Wedding" },
  { value: "PRE_WEDDING", label: "Pre-Wedding" },
  { value: "PORTRAIT", label: "Portrait" },
  { value: "FASHION", label: "Fashion" },
  { value: "CORPORATE", label: "Corporate" },
  { value: "FOOD", label: "Food" },
  { value: "PRODUCT", label: "Product" },
  { value: "LIFESTYLE", label: "Lifestyle" },
  { value: "SANGEET", label: "Sangeet" },
  { value: "HALDI", label: "Haldi" },
  { value: "MEHENDI", label: "Mehendi" },
] as const;

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(c => [c.value, c.label]),
);

export const SPECIALIZATION_OPTIONS = [
  "Wedding",
  "Pre-Wedding",
  "Portrait",
  "Fashion",
  "Corporate",
  "Food",
  "Product",
  "Lifestyle",
  "Sangeet",
  "Haldi",
  "Mehendi",
  "Wildlife",
  "Street",
  "Landscape",
  "Events",
  "Commercial",
  "Newborn",
  "Sports",
] as const;

/* ── Cities ─────────────────────────────────────────────────── */

export const CITIES = [
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Jaipur",
  "Pune",
  "Goa",
  "Ahmedabad",
  "Lucknow",
  "Chandigarh",
  "Kochi",
  "Indore",
  "Udaipur",
  "Mysore",
  "Coimbatore",
  "Vadodara",
  "Nagpur",
  "Bhopal",
  "Surat",
  "Kanpur",
  "Thane",
  "Visakhapatnam",
  "Patna",
  "Ghaziabad",
  "Ludhiana",
  "Agra",
  "Nashik",
  "Faridabad",
  "Meerut",
  "Rajkot",
  "Varanasi",
  "Srinagar",
  "Aurangabad",
  "Dhanbad",
  "Amritsar",
  "Allahabad",
  "Ranchi",
  "Howrah",
  "Jabalpur",
  "Gwalior",
  "Vijayawada",
  "Jodhpur",
  "Madurai",
  "Raipur",
  "Kota",
  "Guwahati",
  "Solapur",
  "Tiruchirappalli",
] as const;

/* ── Event Types (for bookings) ────────────────────────────── */

export const EVENT_TYPES = [
  "Wedding",
  "Pre-Wedding",
  "Sangeet",
  "Haldi",
  "Mehendi",
  "Reception",
  "Engagement",
  "Portrait",
  "Corporate",
  "Product",
  "Food",
  "Fashion",
  "Birthday",
  "Baby Shower",
  "Maternity",
  "Other",
] as const;

/* ── Budget Ranges ──────────────────────────────────────────── */

export const BUDGET_RANGES = [
  { label: "Any Budget", min: 0, max: Infinity },
  { label: "Under ₹15,000", min: 0, max: 15000 },
  { label: "₹15,000 – ₹50,000", min: 15000, max: 50000 },
  { label: "₹50,000 – ₹1,00,000", min: 50000, max: 100000 },
  { label: "₹1,00,000+", min: 100000, max: Infinity },
] as const;

/* ── Collab Types ───────────────────────────────────────────── */

export const COLLAB_TYPES = [
  "Second Shooter",
  "Assistant Photographer",
  "Co-Shoot Partner",
  "Drone Operator",
  "Videographer",
  "Photo Editor",
  "Lighting Assistant",
  "Other",
] as const;
