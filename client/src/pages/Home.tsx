import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, MapPin, ArrowRight, Star } from "lucide-react";
import { useState, useMemo } from "react";
import { Link } from "wouter";
import heroImage from "@/assets/hero-community.png"; 
import { useQuery } from "@tanstack/react-query";
import type { Business } from "@shared/schema";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");

  // Fetches all businesses from the API - React Query caches this so we don't refetch every render
  const { data: businesses = [] } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
  });

  // Dynamically counts how many businesses are in each category for the category cards
  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    businesses.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + 1;
    });
    // Maps each category to a fun emoji icon
    const iconMap: Record<string, string> = {
      Food: "🍕",
      Retail: "🛍️",
      Services: "🔧",
      Wellness: "🌿",
      Entertainment: "🎭",
    };
    return Object.entries(counts).map(([name, count]) => ({
      name,
      icon: iconMap[name] || "📍",
      count,
    }));
  }, [businesses]);

  // Grabs the top 3 highest-rated businesses to feature on the homepage
  const featured = useMemo(() => {
    return [...businesses]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  }, [businesses]);

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Hero Section - the big intro banner at the top of the page */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-accent/20 rounded-l-[100px] -z-10 blur-3xl" />
        
        <div className="container mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-in slide-in-from-left duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Support Local, Grow Together
            </div>
            
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-foreground leading-[1.1]">
              Discover the <span className="text-primary italic">heart</span> of your community.
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
              Connect with unique local businesses, uncover hidden gems, and unlock exclusive deals right in your neighborhood.
            </p>

            {/* Search bar + explore button - search doesn't filter here, just for show on the landing */}
            <div className="flex flex-col sm:flex-row gap-4 max-w-xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input 
                  placeholder="What are you looking for?" 
                  className="pl-10 h-12 text-lg bg-card border-transparent shadow-sm hover:shadow-md transition-shadow"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Link href="/discover">
                <Button size="lg" className="h-12 px-8 text-lg font-medium shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-shadow">
                  Explore Now
                </Button>
              </Link>
            </div>
          </div>

          {/* Hero image with a slight rotation effect - looks cool when you hover */}
          <div className="relative animate-in slide-in-from-right duration-700 delay-200 hidden lg:block">
            <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
              <img 
                src={heroImage} 
                alt="Community illustration" 
                className="w-full h-auto object-cover"
              />
            </div>
            {/* Decorative elements */}
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-secondary rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          </div>
        </div>
      </section>

      {/* Categories Section - shows category cards with counts pulled from the database */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-serif font-bold mb-2">Browse by Category</h2>
              <p className="text-muted-foreground">Find exactly what you need.</p>
            </div>
            <Link href="/discover">
              <Button variant="link" className="text-primary gap-1">
                View All Categories <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link key={cat.name} href="/discover">
                <Card className="group hover:shadow-lg transition-all duration-300 border-none bg-background cursor-pointer overflow-hidden h-full">
                  <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-accent/30 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300">
                      {cat.icon}
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-lg">{cat.name}</h3>
                      <p className="text-sm text-muted-foreground">{cat.count} Listings</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Section - displays the top 3 businesses sorted by rating */}
      <section className="py-20 container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-4xl font-serif font-bold mb-4">Local Favorites</h2>
          <p className="text-muted-foreground text-lg">
            Top-rated businesses loved by your neighbors this week.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {featured.map((business) => (
            <Link key={business.id} href={`/business/${business.id}`}>
              <Card className="overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 group cursor-pointer">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={business.image} 
                    alt={business.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm px-2 py-1 rounded-md text-sm font-bold flex items-center gap-1 shadow-sm">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    {business.rating}
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="text-sm text-primary font-medium mb-2">{business.category}</div>
                  <h3 className="font-serif text-2xl font-bold mb-2 group-hover:text-primary transition-colors">
                    {business.name}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {business.address}
                    </span>
                    <span>{business.reviewCount} reviews</span>
                  </div>
                  
                  {/* Only shows the deal badge if the business actually has a deal */}
                  {business.deal && (
                    <div className="bg-secondary/10 text-secondary-foreground border border-secondary/20 p-3 rounded-lg text-sm font-medium flex items-center gap-2">
                      <span className="text-lg">🏷️</span>
                      {business.deal}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
