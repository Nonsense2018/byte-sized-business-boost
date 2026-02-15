import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Business } from "@shared/schema";
import BusinessCard from "@/components/business/BusinessCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import MapComponent from "@/components/ui/MapComponent";

export default function Discover() {
  // State for all our filter/sort controls
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"rating" | "reviews" | "name">("rating");

  // Pulls all businesses from the API - React Query handles caching automatically
  const { data: businesses = [], isLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
  });

  // This useMemo recalculates filtered + sorted businesses whenever the search/filters change
  // It checks name/description match, category match, and minimum rating all at once
  const filteredBusinesses = useMemo(() => {
    return businesses
      .filter((b) => {
        const matchesSearch =
          b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesCategory =
          selectedCategory === "all" || b.category === selectedCategory;

        const matchesRating = b.rating >= minRating;

        return matchesSearch && matchesCategory && matchesRating;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "reviews") return b.reviewCount - a.reviewCount;
        if (sortBy === "name") return a.name.localeCompare(b.name);
        return 0;
      });
  }, [businesses, searchQuery, selectedCategory, minRating, sortBy]);

  const categories = ["Food", "Retail", "Services", "Wellness", "Entertainment"];

  return (
    <div className="container mx-auto px-4 py-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters - only visible on desktop, mobile uses the Sheet below */}
        <aside className="hidden md:block w-64 space-y-8 flex-shrink-0">
          <div>
            <h3 className="font-serif font-bold text-xl mb-4 text-primary">Filters</h3>
            
            <div className="space-y-6">
              {/* Categories */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Category</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="cat-all" 
                      checked={selectedCategory === "all"}
                      onCheckedChange={() => setSelectedCategory("all")}
                    />
                    <label htmlFor="cat-all" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      All Categories
                    </label>
                  </div>
                  {categories.map((cat) => (
                    <div key={cat} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`cat-${cat}`} 
                        checked={selectedCategory === cat}
                        onCheckedChange={() => setSelectedCategory(cat)}
                      />
                      <label htmlFor={`cat-${cat}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {cat}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              
              <Separator />

              {/* Min rating filter dropdown */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Min Rating</Label>
                <Select onValueChange={(v) => setMinRating(Number(v))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Any Rating</SelectItem>
                    <SelectItem value="4">4+ Stars</SelectItem>
                    <SelectItem value="4.5">4.5+ Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 space-y-6">
          {/* Header & Mobile Filter */}
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl font-serif font-bold text-foreground">Discover Local Gems</h1>
            
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input 
                  placeholder="Search businesses..." 
                  className="pl-9 bg-card"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Mobile filter sheet - slides in from the left on small screens */}
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="md:hidden w-full sm:w-auto">
                      <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-4 space-y-6">
                      {/* Mobile Filters Content */}
                      <div className="space-y-3">
                        <Label>Category</Label>
                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            {categories.map((cat) => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>

                {/* Sort dropdown - works on both mobile and desktop */}
                <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <ArrowUpDown className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="reviews">Most Reviewed</SelectItem>
                    <SelectItem value="name">Name (A-Z)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Loading skeleton while data is being fetched */}
          {isLoading ? (
            <div className="space-y-6">
              <div className="w-full h-[300px] md:h-[400px] bg-muted animate-pulse rounded-xl" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-80 bg-muted animate-pulse rounded-xl" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Map View - shows pins for all filtered businesses using Leaflet */}
              <MapComponent businesses={filteredBusinesses} className="w-full h-[300px] md:h-[400px]" />

              {/* Results Grid - renders a BusinessCard for each matching business */}
              {filteredBusinesses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredBusinesses.map((business) => (
                    <BusinessCard key={business.id} business={business} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-card/50 rounded-xl border border-dashed">
                  <h3 className="text-xl font-serif font-bold text-muted-foreground mb-2">No results found</h3>
                  <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
                  <Button 
                    variant="link" 
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                      setMinRating(0);
                    }}
                  >
                    Clear all filters
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
