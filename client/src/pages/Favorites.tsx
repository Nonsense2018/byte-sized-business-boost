import { useQuery } from "@tanstack/react-query";
import type { Business } from "@shared/schema";
import BusinessCard from "@/components/business/BusinessCard";
import { useFavorites } from "@/hooks/useFavorites";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Favorites() {
  // Gets the list of favorited business IDs from localStorage
  const { favorites } = useFavorites();

  // We fetch ALL businesses and then filter to just the favorited ones
  // This way we don't need a separate API endpoint for favorites
  const { data: businesses = [], isLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
  });

  const favoriteBusinesses = businesses.filter((b) => favorites.includes(b.id));

  return (
    <div className="container mx-auto px-4 py-8 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-2">Your Favorites</h1>
        <p className="text-muted-foreground text-lg">
          Businesses you've bookmarked for easy access.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      ) : favoriteBusinesses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteBusinesses.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
      ) : (
        // Empty state - shown when the user hasn't favorited anything yet
        <div className="text-center py-20 bg-card/50 rounded-xl border border-dashed">
          <Heart className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
          <h3 className="text-xl font-serif font-bold text-muted-foreground mb-2">
            No favorites yet
          </h3>
          <p className="text-muted-foreground mb-6">
            Tap the heart icon on any business to save it here.
          </p>
          <Link href="/discover">
            <Button data-testid="link-discover-from-favorites">Browse Businesses</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
