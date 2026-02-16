# Snapzera Frontend Review (2026-02-16)

## Scope
This document reviews the Snapzera frontend workspace at a code and structure level, with an emphasis on architecture, component inventory, code quality risks, and improvement opportunities.

## Architecture Overview
- Entry point mounts React and global styles in [src/main.tsx](src/main.tsx#L1-L5).
- App shell wires providers (React Query, tooltips, toasters) and routes in [src/App.tsx](src/App.tsx#L1-L63).
- UI system uses Tailwind with CSS variables for theming and custom animation utilities in [src/index.css](src/index.css) and [tailwind.config.ts](tailwind.config.ts#L1-L85).
- Component primitives are shadcn/ui style modules in [src/components/ui](src/components/ui).

## Routing Map
Defined in [src/App.tsx](src/App.tsx#L25-L45):
- / -> Home (Index)
- /browse -> Browse photographers
- /photographer/:id -> Photographer profile
- /book/:id -> Booking request
- /collab/:id -> Collaboration request
- /feed -> Social feed
- /reels -> Reels viewer
- /signin -> Sign in
- /signup -> Sign up
- /bookings -> Client dashboard
- /messages -> Messages
- /photographer-dashboard -> Photographer dashboard
- * -> Not found

## Pages (Catalog)
- Home landing page with hero, category grid, featured photographers, and CTA: [src/pages/Index.tsx](src/pages/Index.tsx)
- Browse with search and filters, plus location-aware nearby section: [src/pages/Browse.tsx](src/pages/Browse.tsx)
- Photographer profile with portfolio and reviews: [src/pages/PhotographerProfile.tsx](src/pages/PhotographerProfile.tsx)
- Booking request form with redirect overlay: [src/pages/BookingRequest.tsx](src/pages/BookingRequest.tsx)
- Collab request form with redirect overlay: [src/pages/CollabRequest.tsx](src/pages/CollabRequest.tsx)
- Social feed with posts and suggested users: [src/pages/Feed.tsx](src/pages/Feed.tsx)
- Reels experience: [src/pages/Reels.tsx](src/pages/Reels.tsx)
- Messages UI with mock conversations: [src/pages/Messages.tsx](src/pages/Messages.tsx)
- Client bookings dashboard: [src/pages/ClientDashboard.tsx](src/pages/ClientDashboard.tsx)
- Photographer dashboard with tabs (overview, profile, portfolio, bookings, calendar, analytics): [src/pages/PhotographerDashboard.tsx](src/pages/PhotographerDashboard.tsx)
- Auth pages (Sign in / Sign up): [src/pages/SignIn.tsx](src/pages/SignIn.tsx), [src/pages/SignUp.tsx](src/pages/SignUp.tsx)
- Not found: [src/pages/NotFound.tsx](src/pages/NotFound.tsx)

## Shared Components (Catalog)
- Global navigation with theme toggle: [src/components/Navbar.tsx](src/components/Navbar.tsx)
- Footer: [src/components/Footer.tsx](src/components/Footer.tsx)
- Photographer card: [src/components/PhotographerCard.tsx](src/components/PhotographerCard.tsx)
- Swipe gallery: [src/components/SwipeGallery.tsx](src/components/SwipeGallery.tsx)
- Page transition overlay: [src/components/ApertureReveal.tsx](src/components/ApertureReveal.tsx)
- Redirect overlay: [src/components/RedirectOverlay.tsx](src/components/RedirectOverlay.tsx)
- Interaction helpers (magnetic button, tilt, shutter theme):
  - [src/components/MagneticButton.tsx](src/components/MagneticButton.tsx)
  - [src/components/TiltCard.tsx](src/components/TiltCard.tsx)
  - [src/components/ShutterToggle.tsx](src/components/ShutterToggle.tsx)

## Data and State
- Mock photographer data with locations and pricing: [src/data/photographers.ts](src/data/photographers.ts)
- Mock feed and reels data: [src/data/feed-data.ts](src/data/feed-data.ts)
- State is mostly local component state; no API integration yet.
- Geolocation hook used for nearby photographers: [src/hooks/useGeolocation.ts](src/hooks/useGeolocation.ts)

## Styling and Motion
- Dark theme is default with light class toggle in [src/index.css](src/index.css).
- Custom animation utilities (aperture, shutter, focus) in [src/index.css](src/index.css).
- Framer Motion used extensively for reveal and transitions.

## Testing
- Vitest configured for jsdom in [vitest.config.ts](vitest.config.ts#L1-L16).
- Only a placeholder test exists: [src/test/example.test.ts](src/test/example.test.ts#L1-L7).

## Code Quality Review (Findings)
- **High: brand naming should stay consistent.** Keep all UI surfaces aligned to Snapzera to avoid user confusion and marketing drift.
- **Medium: budget filter UI is not applied to the actual filtering logic.** `budgetFilter` is tracked and displayed, but never used in `filtered` logic, so users can select budgets without effect. See [src/pages/Browse.tsx](src/pages/Browse.tsx#L28-L51).
- **Medium: role selection is not enforced in the submit handler.** The button is disabled when no role is selected, but `handleSubmit` does not validate `role`, so form submission via Enter can still proceed. See [src/pages/SignUp.tsx](src/pages/SignUp.tsx#L21-L28) and [src/pages/SignUp.tsx](src/pages/SignUp.tsx#L134-L139).
- **Low: not-found page uses a hard reload link.** The anchor tag forces a full page reload instead of client-side navigation. See [src/pages/NotFound.tsx](src/pages/NotFound.tsx#L16-L18).
- **Low: geolocation errors are stored but not surfaced in the UI.** The hook exposes `error`, but Browse does not show any error state if permissions are denied or timeouts occur. See [src/hooks/useGeolocation.ts](src/hooks/useGeolocation.ts#L10-L41).

## Opportunities and Recommendations
- Consolidate naming across Navbar, Footer, and auth pages to a single brand.
- Apply budget filtering by mapping selected ranges to `priceRange` or by adding numeric price fields in data.
- Validate `role` in `handleSubmit` to prevent submission via keyboard and to show a consistent error message.
- Replace hard reload link in NotFound with a `Link` to preserve SPA navigation.
- Expand tests to cover at least the Browse filters, SignUp validation, and routing to reduce regressions.

## Notes
- This codebase is heavily visual and animation-driven, with a strong cinematic theme. Keep motion tuning consistent if more pages are added.
- Mock data is detailed and ready for API replacement later; plan for a data layer (React Query hooks) when integrating a backend.
