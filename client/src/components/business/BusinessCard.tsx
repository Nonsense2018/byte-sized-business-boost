// Reusable business card component - used on the Discover page and Favorites page
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Heart, ShieldCheck } from "lucide-react";
import type { Business } from "@shared/schema";
import { Link } from "wouter";
import { useFavorites } from "@/hooks/useFavorites";

interface BusinessCardProps {
  business: Business;
}

export default function BusinessCard({ business }: BusinessCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(business.id);

  return (
    <Link href={`/business/${business.id}`} className="block h-full" data-testid={`card-business-${business.id}`}>
        <Card className="h-full border-none shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden bg-card flex flex-col">
          <div className="relative h-48 overflow-hidden">
            <img
              src={business.image}
              alt={business.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* Category badge + verified badge overlay on the image */}
            <div className="absolute top-3 left-3 flex gap-2">
              <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm text-foreground font-medium shadow-sm">
                {business.category}
              </Badge>
              {business.verified && (
                <Badge variant="default" className="bg-primary/90 backdrop-blur-sm text-primary-foreground font-medium shadow-sm gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </Badge>
              )}
            </div>
            {/* Heart button - uses e.preventDefault() so clicking it doesn't navigate to the detail page */}
            <Button
              variant="ghost"
              size="icon"
              data-testid={`button-favorite-${business.id}`}
              className={`absolute top-3 right-3 backdrop-blur-sm rounded-full w-8 h-8 ${
                saved
                  ? "bg-red-50/80 text-red-500 hover:bg-red-100/80 hover:text-red-600"
                  : "bg-background/50 text-foreground hover:bg-background/80 hover:text-red-500"
              }`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleFavorite(business.id);
              }}
            >
              <Heart className={`w-4 h-4 ${saved ? "fill-red-500" : ""}`} />
            </Button>
          </div>
          
          <CardContent className="p-5 flex-grow">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-serif text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                {business.name}
              </h3>
              <div className="flex items-center gap-1 bg-yellow-100/50 px-1.5 py-0.5 rounded text-yellow-700 font-bold text-sm">
                <Star className="w-3.5 h-3.5 fill-yellow-600 text-yellow-600" />
                {business.rating}
              </div>
            </div>
            
            <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
              {business.description}
            </p>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {business.address}
              </span>
              <span>•</span>
              <span>{business.reviewCount} reviews</span>
            </div>
          </CardContent>

          {/* Deal banner at the bottom - only renders if the business has an active deal */}
          {business.deal && (
            <CardFooter className="p-5 pt-0 mt-auto">
              <div className="w-full bg-secondary/10 border border-secondary/20 border-dashed p-2.5 rounded-lg flex items-center gap-2.5 text-secondary-foreground text-sm font-medium">
                <span className="text-lg">🏷️</span>
                <span className="truncate">{business.deal}</span>
              </div>
            </CardFooter>
          )}
        </Card>
    </Link>
  );
}
