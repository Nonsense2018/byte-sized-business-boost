// Seed script - populates the database with sample data for Modesto local businesses
// Run this once to set up the initial data so the app isn't empty when you first load it
import { db } from "./db";
import { businesses, events, questions } from "@shared/schema";

// Extracted into a reusable function so the server can call it on startup too
export async function seedDatabase() {
  // Check if we already have data so we don't duplicate everything on re-runs
  const existingBusinesses = await db.select().from(businesses);
  if (existingBusinesses.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  console.log("Seeding database...");

  // These are all real businesses and places in Modesto, CA
  // Some use Unsplash images as placeholders, others use local images we took
  await db.insert(businesses).values([
    {
      name: "Commonwealth",
      category: "Food",
      description: "A modern gastropub featuring craft beers, creative pub fare, and a relaxed industrial-chic atmosphere in downtown Modesto.",
      rating: 4.8,
      reviewCount: 432,
      image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=800",
      address: "1022 11th St, Modesto, CA",
      phone: "(209) 248-7451",
      deal: "Half-off appetizers during Happy Hour (3-6 PM)",
      verified: true,
      lat: 37.6421,
      lng: -121.0003,
    },
    {
      name: "The Chartreuse Muse",
      category: "Retail",
      description: "A premier art gallery and school offering unique local art, handmade gifts, and art classes for all ages.",
      rating: 4.9,
      reviewCount: 89,
      image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800",
      address: "918 10th St, Modesto, CA",
      phone: "(209) 525-4688",
      deal: "10% off your first art class registration",
      verified: true,
      lat: 37.6405,
      lng: -120.9995,
    },
    {
      name: "Galletto Ristorante",
      category: "Food",
      description: "Upscale Northern Italian cuisine served in an elegant setting with a beautiful vine-covered patio.",
      rating: 4.7,
      reviewCount: 856,
      image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800",
      address: "1101 J St, Modesto, CA",
      phone: "(209) 523-4500",
      verified: true,
      lat: 37.6415,
      lng: -120.9988,
    },
    {
      name: "Modesto Yoga",
      category: "Wellness",
      description: "A welcoming community studio offering Vinyasa, Hatha, and Restorative yoga classes for all levels.",
      rating: 5.0,
      reviewCount: 124,
      image: "/assets/modesto-yoga.jpg",
      address: "1311 J St, Modesto, CA",
      phone: "(209) 527-9642",
      deal: "First week of unlimited classes for $25",
      verified: true,
      lat: 37.6430,
      lng: -120.9960,
    },
    {
      name: "Vintage Faire Mall",
      category: "Retail",
      description: "The premier shopping destination in the Central Valley with over 100 stores and restaurants.",
      rating: 4.4,
      reviewCount: 2300,
      image: "/assets/vintage-faire.jpg",
      address: "3401 Dale Rd, Modesto, CA",
      phone: "(209) 524-1575",
      verified: true,
      lat: 37.6970,
      lng: -121.0665,
    },
    {
      name: "Mocha Magic Cafe",
      category: "Food",
      description: "Cozy local cafe known for signature espresso drinks and freshly baked pastries.",
      rating: 4.6,
      reviewCount: 310,
      image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=800",
      address: "920 16th St, Modesto, CA",
      phone: "(209) 522-8900",
      deal: "Free cookie with large latte purchase",
      verified: true,
      lat: 37.6450,
      lng: -120.9950,
    },
    {
      name: "Tech Fix Modesto",
      category: "Services",
      description: "Fast, reliable repair services for smartphones, tablets, and computers.",
      rating: 4.5,
      reviewCount: 89,
      image: "/assets/tech-fix.jpg",
      address: "2001 McHenry Ave, Modesto, CA",
      phone: "(209) 555-0199",
      deal: "$10 off screen replacement",
      verified: true,
      lat: 37.6620,
      lng: -121.0020,
    },
    {
      name: "Bookish Modesto",
      category: "Retail",
      description: "Independent bookstore offering a curated selection of new and used books.",
      rating: 4.9,
      reviewCount: 156,
      image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800",
      address: "811 W Roseburg Ave, Modesto, CA",
      phone: "(209) 555-READ",
      verified: true,
      lat: 37.6685,
      lng: -121.0150,
    },
  ]);

  // Sample events to show on the community page
  await db.insert(events).values([
    {
      title: "Downtown Farmers Market",
      date: "Sat, Oct 28 • 9:00 AM",
      location: "City Square",
      image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&q=80&w=800",
      category: "Event",
    },
    {
      title: "Small Business Workshop",
      date: "Tue, Oct 31 • 6:00 PM",
      location: "Public Library",
      image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=800",
      category: "Workshop",
    },
    {
      title: "Yoga in the Park",
      date: "Sun, Nov 5 • 10:00 AM",
      location: "Graceada Park",
      image: "https://images.unsplash.com/photo-1599447421405-075241dd7167?auto=format&fit=crop&q=80&w=800",
      category: "Wellness",
    },
  ]);

  // A few starter questions so the community page doesn't look empty
  await db.insert(questions).values([
    {
      author: "Sarah M.",
      question: "Anyone know a good place for laptop repair in Modesto?",
      tags: ["Services", "Tech"],
      likes: 12,
      createdAt: new Date().toISOString(),
    },
    {
      author: "Mike T.",
      question: "Best patio for outdoor dining this weekend?",
      tags: ["Food", "Dining"],
      likes: 24,
      createdAt: new Date().toISOString(),
    },
    {
      author: "Jessica L.",
      question: "Looking for local handmade jewelry shops!",
      tags: ["Retail", "Local Art"],
      likes: 7,
      createdAt: new Date().toISOString(),
    },
  ]);

  console.log("Database seeded successfully!");
}

