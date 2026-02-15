// Two-step review dialog: Step 1 = write your review, Step 2 = reCAPTCHA verification
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Star, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ReCaptcha from "@/components/ui/ReCaptcha";

interface ReviewDialogProps {
  businessName: string;
  businessId: number;
}

export default function ReviewDialog({ businessName, businessId }: ReviewDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");

  // Clears all form fields when the dialog closes
  const resetForm = () => {
    setStep(1);
    setRating(0);
    setHoverRating(0);
    setReviewText("");
    setEmail("");
    setUserName("");
    setRecaptchaToken("");
  };

  // Sends the review to the API with the reCAPTCHA token for verification
  const reviewMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/businesses/${businessId}/reviews`, {
        businessId,
        userName: userName || "Anonymous",
        rating,
        text: reviewText,
        email: email || "anonymous@review.local",
        date: new Date().toISOString().split("T")[0],
        recaptchaToken,
      });
    },
    onSuccess: () => {
      // Invalidate both reviews and businesses cache so the new review count shows up
      queryClient.invalidateQueries({ queryKey: [`/api/businesses/${businessId}/reviews`] });
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      toast({
        title: "Review Submitted",
        description: "Thank you for supporting local businesses!",
      });
      setOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message || "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Validates rating and text before moving to the captcha step
  const handleNext = () => {
    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a star rating.",
        variant: "destructive",
      });
      return;
    }
    if (!reviewText.trim()) {
      toast({
        title: "Review required",
        description: "Please write a few words about your experience.",
        variant: "destructive",
      });
      return;
    }
    setRecaptchaToken("");
    setStep(2);
  };

  const handleSubmit = () => {
    if (!recaptchaToken) {
      toast({
        title: "Verification Required",
        description: "Please complete the reCAPTCHA verification.",
        variant: "destructive",
      });
      return;
    }
    reviewMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button data-testid="button-write-review">Write a Review</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Review {businessName}</DialogTitle>
          <DialogDescription>
            {step === 1 && "Share your experience with the community."}
            {step === 2 && "Verify you're not a robot before posting."}
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          {/* Step 1: Rating, name, review text, and optional email */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-4">
              {/* Interactive star rating - highlights stars on hover */}
              <div className="flex flex-col items-center gap-2">
                <Label>Your Rating</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="transition-transform hover:scale-110 focus:outline-none"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      data-testid={`button-star-${star}`}
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= (hoverRating || rating)
                            ? "fill-yellow-500 text-yellow-500"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="userName">Your Name</Label>
                <Input
                  id="userName"
                  placeholder="e.g. John D."
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  data-testid="input-review-username"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="review">Your Review</Label>
                <Textarea
                  id="review"
                  placeholder="Tell us what you liked..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="h-24"
                  data-testid="input-review-text"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Email (optional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-review-email"
                />
              </div>
            </div>
          )}

          {/* Step 2: reCAPTCHA verification before submitting */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 text-center space-y-4">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg mb-1">Quick Verification</h3>
                  <p className="text-sm text-muted-foreground">Complete the check below to post your review</p>
                </div>
                <div className="flex justify-center">
                  <ReCaptcha
                    onVerify={(token) => setRecaptchaToken(token)}
                    onExpire={() => setRecaptchaToken("")}
                  />
                </div>
                {recaptchaToken && (
                  <p className="text-sm text-green-600 font-medium animate-in fade-in">Verified!</p>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2 sm:gap-0">
          {step === 2 && (
            <Button variant="outline" onClick={() => setStep(1)} className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          )}
          {step === 1 && (
            <Button onClick={handleNext} className="flex-1" data-testid="button-review-next">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          {step === 2 && (
            <Button
              onClick={handleSubmit}
              disabled={!recaptchaToken || reviewMutation.isPending}
              className="flex-1"
              data-testid="button-submit-review"
            >
              {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
