# Byte-Sized Business Boost

A web application built for the FBLA Coding & Programming competitive event. The platform helps users discover, support, and engage with local small businesses in Modesto, California.

## What It Does

Byte-Sized Business Boost (branded as "LocalLens" in the app) connects community members with local businesses through an interactive platform. Users can browse businesses by category, read and leave reviews, save their favorites, claim exclusive deals, and participate in a community Q&A board.

We chose Modesto, CA as our focus city because it's a real community with a vibrant small business scene, and we wanted the app to feel grounded in a real place rather than using generic placeholder data.

## Features

Here's how we addressed each of the competition requirements:

1. **Business Discovery & Filtering** - Users can search for businesses by name or description, filter by category (Food, Retail, Services, Wellness, Entertainment), and set minimum rating thresholds. An interactive map powered by Leaflet and OpenStreetMap shows business locations across Modesto.

2. **Reviews & Ratings** - Each business has a dedicated page where users can read existing reviews and submit their own with a star rating. Reviews update the business's average rating in real time. There's also a reply system so business owners or other users can respond to reviews.

3. **Sorting** - Businesses can be sorted by highest rated, most reviewed, or alphabetically. The sorting works alongside the filters so users can narrow down and organize results however they want.

4. **Favorites / Bookmarking** - Users can tap the heart icon on any business card or detail page to save it to their favorites. Favorites are stored in the browser's localStorage so they persist between visits without requiring an account. There's a dedicated Favorites page accessible from the navbar.

5. **Deals & Incentives** - Businesses can have special deals attached to their listing. These show up as coupon-style cards on the business detail page with a "Claim Deal" button. Deals are also previewed on business cards in the discover grid.

6. **Automated Verification / Bot Prevention** - We use Google reCAPTCHA v2 ("I'm not a robot" checkbox) on all user-submitted content: new business listings, reviews, community questions, and event submissions. The reCAPTCHA token is verified server-side so someone can't bypass it by hitting the API directly.

## Tech Stack

**Frontend:**
- React with TypeScript
- Vite (build tool and dev server)
- TailwindCSS for styling
- shadcn/ui component library
- wouter for client-side routing
- TanStack React Query for data fetching and caching
- Leaflet + React Leaflet for maps (using OpenStreetMap tiles, no API key needed)
- Lucide React for icons

**Backend:**
- Node.js with Express
- TypeScript throughout
- Zod for request validation

**Database:**
- PostgreSQL
- Drizzle ORM for type-safe database queries and schema management

**Other:**
- Google reCAPTCHA v2 for bot prevention
- localStorage for client-side persistence (favorites, likes)

## Project Structure

```
client/src/
  pages/           - Main page components (Home, Discover, BusinessDetail, Community, Favorites)
  components/      - Reusable UI components organized by feature
    business/      - BusinessCard, BusinessListingDialog
    reviews/       - ReviewDialog
    community/     - AskQuestionDialog, SubmitEventDialog
    layout/        - Navbar
    ui/            - ReCaptcha, MapComponent, shadcn components
  hooks/           - Custom React hooks (useFavorites, useLikes)
  lib/             - API helper and query client config
  assets/          - Hero image and custom business photos

server/
  index.ts         - Express server entry point
  routes.ts        - All API route handlers
  storage.ts       - Database operations (CRUD layer)
  db.ts            - PostgreSQL connection setup
  seed.ts          - Initial data seeding for Modesto businesses

shared/
  schema.ts        - Database schema definitions and TypeScript types (shared between frontend and backend)
```

## Running Locally

1. Make sure you have Node.js installed
2. Set up a PostgreSQL database and set the `DATABASE_URL` environment variable
3. Install dependencies:
   ```
   npm install
   ```
4. The database tables are created automatically via Drizzle, and the app seeds itself with sample data on first startup
5. Start the dev server:
   ```
   npm run dev
   ```
6. Open `http://localhost:5000` in your browser

## Design Choices

We went with a "Warm Editorial" aesthetic to make the app feel inviting and different from a typical tech product. The design uses:

- **Fraunces** (serif) for headings to give it a newspaper/editorial feel
- **Outfit** (sans-serif) for body text for clean readability
- A warm beige color palette instead of plain white backgrounds
- Deep forest green as the primary color
- Terracotta as the secondary/accent color

The goal was to make it feel like a local community publication rather than a generic business directory.

## The Data

All 8 businesses in the seed data are based on real locations in Modesto, CA with accurate map coordinates. We used a mix of Unsplash placeholder images and custom photos. The community events and Q&A questions are sample data to demonstrate the feature.

## Team

Built for the FBLA Coding & Programming competitive event.
