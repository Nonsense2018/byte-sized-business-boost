# Byte-Sized Business Boost

## Overview
An FBLA "Coding & Programming" competition demo platform for discovering, supporting, and engaging with local small businesses in Modesto, California. Features business discovery/filtering, reviews/ratings with bot prevention, personalization features, deals/incentives, and business verification.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui
- **Backend**: Express.js API server
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: wouter (frontend), Express (backend API)
- **Data Fetching**: TanStack React Query
- **Map**: Leaflet + OpenStreetMap (no API key needed)

## Project Structure
```
client/src/
  pages/          - Home, Discover, BusinessDetail, Community, Favorites
  components/     - business/, reviews/, community/, layout/, ui/
  hooks/          - useFavorites.ts, useLikes.ts (localStorage-persisted)
  lib/            - queryClient.ts (API helpers)
  assets/         - hero image, custom business images
server/
  index.ts        - Express server entry
  routes.ts       - API routes (/api/*)
  storage.ts      - Database CRUD operations via Drizzle
  db.ts           - PostgreSQL connection
  seed.ts         - Initial data seeding script
shared/
  schema.ts       - Drizzle schema + Zod validation types
```

## API Endpoints
- GET/POST /api/businesses
- GET /api/businesses/:id
- GET/POST /api/businesses/:id/reviews
- GET/POST /api/questions
- POST /api/questions/:id/like
- POST /api/questions/:id/unlike
- GET/POST /api/questions/:id/answers
- GET/POST /api/reviews/:id/replies
- GET/POST /api/events
- POST /api/verify/recaptcha (reCAPTCHA token validation)

## Key Features
- 8 real Modesto businesses with accurate map coordinates
- Google reCAPTCHA v2 ("I'm not a robot") for bot prevention on questions, reviews, and business listings
- Interactive Leaflet map centered on Modesto, CA
- Community Q&A board with toggle likes (optimistic updates)
- Review reply system with database persistence
- Deals/incentives with coupon-style claim cards
- Category filtering, sorting, search
- Favorites/bookmarking system with localStorage persistence

## Design
- "Warm Editorial" aesthetic
- Fonts: Fraunces (serif headings) + Outfit (sans body)
- Warm beige color palette (background: 35 30% 93%)
- Deep forest green primary, terracotta secondary

## User Preferences
- Unique visuals, not typical AI website look
- Warmer beige tones instead of white
- Automated verification (no manual document review) for business listings
- Google reCAPTCHA v2 for bot prevention

## Environment Variables
- RECAPTCHA_SECRET_KEY: Google reCAPTCHA v2 secret key (currently using test key)
- VITE_RECAPTCHA_SITE_KEY: Google reCAPTCHA v2 site key (currently using test key)

## Recent Changes
- 2026-02-15: Full project audit - removed dead code, updated meta tags, unified reCAPTCHA across all forms
- 2026-02-15: Updated ReviewDialog to use reCAPTCHA instead of hardcoded email verification
- 2026-02-15: Removed unused email verification endpoints and dead mockData.ts
- 2026-02-14: Simplified business listing flow to Business Info + reCAPTCHA (removed email verification step)
- 2026-02-14: Added Google reCAPTCHA v2 replacing math CAPTCHA for questions and business listings
- 2026-02-14: Added review reply system with database persistence
- 2026-02-14: Added toggle likes with optimistic updates on Q&A questions
- 2026-02-14: Added favorites/bookmarking system with dedicated Favorites page
- 2026-02-14: Fixed nested <a> tag warnings in Navbar and BusinessCard
- 2026-02-14: Changed theme from cream/white to warmer beige tones
- 2026-02-14: Full-stack conversion from mock data to PostgreSQL backend
