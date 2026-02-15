import { useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Business, Review, Reply as ReplyType } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { 
  Star, 
  MapPin, 
  Phone, 
  Clock, 
  Globe, 
  Share2, 
  Heart, 
  CheckCircle2,
  Scissors,
  MessageCircle,
  Reply,
  Send
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import ReviewDialog from "@/components/reviews/ReviewDialog";
import MapComponent from "@/components/ui/MapComponent";
import { Textarea } from "@/components/ui/textarea";
import { useFavorites } from "@/hooks/useFavorites";

// Separate component for each review card - handles displaying replies and the reply form
function ReviewCard({ review, replyingTo, setReplyingTo, replyText, setReplyText, replyAuthor, setReplyAuthor, handleReplySubmit, replyMutation }: {
  review: Review;
  replyingTo: number | null;
  setReplyingTo: (id: number | null) => void;
  replyText: string;
  setReplyText: (text: string) => void;
  replyAuthor: string;
  setReplyAuthor: (name: string) => void;
  handleReplySubmit: (reviewId: number) => void;
  replyMutation: any;
}) {
  // Fetches replies for this specific review from the API
  const { data: reviewReplies = [] } = useQuery<ReplyType[]>({
    queryKey: ["replies", review.id],
    queryFn: async () => {
      const res = await fetch(`/api/reviews/${review.id}/replies`);
      if (!res.ok) throw new Error("Failed to fetch replies");
      return res.json();
    },
  });

  return (
    <Card className="border-none bg-card/50">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{review.userName[0]}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-bold">{review.userName}</div>
              <div className="text-xs text-muted-foreground">{review.date}</div>
            </div>
          </div>
          {/* Star rating display - fills in stars up to the review's rating */}
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${star <= review.rating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/30"}`}
              />
            ))}
          </div>
        </div>
        <p className="text-muted-foreground mb-4">{review.text}</p>

        {/* Threaded replies - shown indented with a left border to look like a conversation */}
        {reviewReplies.length > 0 && (
          <div className="ml-6 border-l-2 border-primary/10 pl-4 space-y-3 mb-4">
            {reviewReplies.map((r) => (
              <div key={r.id} className="text-sm">
                <span className="font-semibold text-foreground">{r.author}</span>
                <p className="text-muted-foreground mt-0.5">{r.text}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground h-8 px-2"
            onClick={() => setReplyingTo(replyingTo === review.id ? null : review.id)}
            data-testid={`button-reply-${review.id}`}
          >
            <Reply className="w-4 h-4 mr-1" /> Reply
          </Button>
        </div>

        {/* Reply form - only shows when user clicks the Reply button */}
        {replyingTo === review.id && (
          <div className="mt-4 space-y-2 animate-in fade-in slide-in-from-top-2">
            <Input
              placeholder="Your name (optional)"
              value={replyAuthor}
              onChange={(e) => setReplyAuthor(e.target.value)}
              className="h-8 text-sm"
            />
            <div className="flex gap-2">
              <Textarea
                placeholder="Write a reply..."
                className="min-h-[60px]"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <Button
                size="icon"
                className="h-auto"
                onClick={() => handleReplySubmit(review.id)}
                disabled={replyMutation.isPending}
                data-testid={`button-submit-reply-${review.id}`}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function BusinessDetail() {
  // Gets the business ID from the URL params (e.g. /business/3 -> id = 3)
  const [, params] = useRoute("/business/:id");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyAuthor, setReplyAuthor] = useState("");

  const businessId = params?.id ? Number(params.id) : 0;

  // Fetch the business details and its reviews in parallel
  const { data: business, isLoading: businessLoading } = useQuery<Business>({
    queryKey: [`/api/businesses/${businessId}`],
    enabled: businessId > 0,
  });

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: [`/api/businesses/${businessId}/reviews`],
    enabled: businessId > 0,
  });

  // Loading skeleton while we wait for the API
  if (businessLoading) {
    return (
      <div className="min-h-screen bg-background animate-in fade-in duration-500 pb-20">
        <div className="h-[40vh] w-full bg-muted animate-pulse" />
        <div className="container mx-auto px-4 -mt-20 relative z-20">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="h-64 bg-muted animate-pulse rounded-xl" />
              <div className="h-40 bg-muted animate-pulse rounded-xl" />
            </div>
            <div className="h-64 bg-muted animate-pulse rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!business) {
    return <div className="p-8 text-center">Business not found</div>;
  }

  const isSaved = isFavorite(business.id);

  // Toggles favorite and shows a toast notification
  const handleSave = () => {
    toggleFavorite(business.id);
    toast({
      title: isSaved ? "Removed from favorites" : "Added to favorites",
      description: isSaved ? `${business.name} has been removed.` : `${business.name} has been saved to your list.`,
    });
  };

  const handleClaimDeal = () => {
    toast({
      title: "Deal Claimed!",
      description: "Show this screen at checkout to redeem.",
      duration: 5000,
    });
  };

  // Mutation for posting a reply to a review - invalidates the cache so new reply shows up
  const replyMutation = useMutation({
    mutationFn: async (reviewId: number) => {
      await apiRequest("POST", `/api/reviews/${reviewId}/replies`, {
        author: replyAuthor || "Anonymous",
        text: replyText,
        createdAt: new Date().toISOString(),
      });
      return reviewId;
    },
    onSuccess: (reviewId) => {
      queryClient.invalidateQueries({ queryKey: ["replies", reviewId] });
      toast({
        title: "Reply Posted",
        description: "Your reply has been added.",
      });
      setReplyingTo(null);
      setReplyText("");
      setReplyAuthor("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to post reply. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleReplySubmit = (reviewId: number) => {
    if (!replyText.trim()) {
      toast({
        title: "Reply required",
        description: "Please write a reply.",
        variant: "destructive",
      });
      return;
    }
    replyMutation.mutate(reviewId);
  };

  return (
    <div className="min-h-screen bg-background animate-in fade-in duration-500 pb-20">
      {/* Hero Image - big banner photo at the top with a gradient fade */}
      <div className="relative h-[40vh] w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
        <img 
          src={business.image} 
          alt={business.name} 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content overlaps the hero image with negative margin - gives it that modern card-over-image look */}
      <div className="container mx-auto px-4 -mt-20 relative z-20">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Main Content - takes up 2/3 of the grid */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header Card */}
            <Card className="border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-sm">
                        {business.category}
                      </Badge>
                      {business.verified && (
                        <Badge variant="outline" className="text-primary border-primary/20 gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified Business
                        </Badge>
                      )}
                    </div>
                    <h1 className="text-4xl font-serif font-bold text-foreground mb-2">
                      {business.name}
                    </h1>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                        <span className="font-bold text-foreground">{business.rating}</span>
                        <span>({business.reviewCount} reviews)</span>
                      </div>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" /> {business.address}
                      </span>
                    </div>
                  </div>

                  {/* Save and share buttons */}
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={handleSave} data-testid="button-save-business">
                      <Heart className={`w-5 h-5 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Contact info and hours side by side */}
                <div className="grid sm:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-4">
                    <h3 className="font-serif font-bold text-lg">Contact & Location</h3>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <MapPin className="w-5 h-5 text-primary" />
                      {business.address}
                    </div>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Phone className="w-5 h-5 text-primary" />
                      {business.phone}
                    </div>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Globe className="w-5 h-5 text-primary" />
                      <a href={business.website || "#"} className="hover:underline">
                        {business.website || "www.website.com"}
                      </a>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-serif font-bold text-lg">Hours</h3>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Clock className="w-5 h-5 text-primary" />
                      <div>
                        <p><span className="w-20 inline-block font-medium">Mon-Fri:</span> 9:00 AM - 6:00 PM</p>
                        <p><span className="w-20 inline-block font-medium">Sat:</span> 10:00 AM - 4:00 PM</p>
                        <p><span className="w-20 inline-block font-medium">Sun:</span> Closed</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* About Section */}
            <div className="space-y-4">
              <h2 className="text-2xl font-serif font-bold">About</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {business.description}
              </p>
            </div>

            {/* Reviews Section - lists all reviews with the option to write a new one */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif font-bold">Reviews</h2>
                <ReviewDialog businessName={business.name} businessId={business.id} />
              </div>
              
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-8 bg-card/50 rounded-xl border border-dashed">
                    <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      replyingTo={replyingTo}
                      setReplyingTo={setReplyingTo}
                      replyText={replyText}
                      setReplyText={setReplyText}
                      replyAuthor={replyAuthor}
                      setReplyAuthor={setReplyAuthor}
                      handleReplySubmit={handleReplySubmit}
                      replyMutation={replyMutation}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - deal card and map */}
          <div className="space-y-6">
            {/* Deal Card - styled like a coupon with a dashed line and scissors icon */}
            {business.deal && (
              <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative">
                <div className="absolute -right-8 -top-8 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                <CardContent className="p-6 text-center space-y-4 relative z-10">
                  <div className="bg-white/20 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-2xl">
                    🎉
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-1">Special Offer</h3>
                    <p className="text-primary-foreground/90">{business.deal}</p>
                  </div>
                  <div className="my-4 border-t-2 border-dashed border-white/30 relative">
                    <Scissors className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-white/50 bg-primary px-1" />
                  </div>
                  <Button 
                    className="w-full bg-white text-primary hover:bg-white/90 font-bold"
                    onClick={handleClaimDeal}
                  >
                    Claim Deal
                  </Button>
                  <p className="text-xs text-primary-foreground/60">Valid until Feb 28, 2026</p>
                </CardContent>
              </Card>
            )}

            {/* Map showing this business's location */}
            <Card className="overflow-hidden border-none shadow-md h-auto">
               <MapComponent businesses={[business]} className="w-full h-64 rounded-t-lg rounded-b-none" />
              <CardContent className="p-4">
                <Button variant="outline" className="w-full">Get Directions</Button>
              </CardContent>
            </Card>
          </div>
          
        </div>
      </div>
    </div>
  );
}
