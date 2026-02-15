// Three-step dialog for listing a new business:
// Step 1: Fill out business info → Step 2: reCAPTCHA check → Step 3: Confirmation + publish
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Building2, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ReCaptcha from "@/components/ui/ReCaptcha";

const CATEGORIES = ["Food", "Retail", "Services", "Wellness", "Entertainment"];

export default function BusinessListingDialog() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");

  const [recaptchaToken, setRecaptchaToken] = useState("");

  const resetForm = () => {
    setStep(1);
    setBusinessName("");
    setCategory("");
    setDescription("");
    setAddress("");
    setPhone("");
    setEmail("");
    setWebsite("");
    setRecaptchaToken("");
  };

  // Submits the new business listing to the API
  // Default coords are set to Modesto center since we don't have a geocoding API yet
  const businessMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/businesses", {
        name: businessName,
        category: category || "Services",
        description: description || "A new local business in Modesto.",
        image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800",
        address: address || "Modesto, CA",
        phone,
        deal: null,
        verified: true,
        lat: 37.6391,
        lng: -120.9969,
        email: email || null,
        website: website || null,
        recaptchaToken,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      toast({
        title: "Business Listed!",
        description: "Your business is now live on the platform.",
      });
      setOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message || "Failed to list business. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGoToCaptcha = () => {
    if (!businessName.trim()) {
      toast({ title: "Name required", description: "Please enter your business name.", variant: "destructive" });
      return;
    }
    setStep(2);
  };

  const handleCaptchaVerified = () => {
    setStep(3);
  };

  // Progress bar labels for the three steps
  const stepLabels = ["Business Info", "Bot Check", "Confirmed"];

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-list-business">
          <Building2 className="w-4 h-4" /> List Your Business
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">List Your Business</DialogTitle>
          <DialogDescription>
            Join the Modesto community network. We verify all listings automatically.
          </DialogDescription>
        </DialogHeader>

        {/* Step progress indicator */}
        <div className="flex gap-1 mb-2">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex-1 text-center">
              <div className={`h-1.5 rounded-full mb-1 transition-colors ${i + 1 <= step ? "bg-primary" : "bg-muted"}`} />
              <span className={`text-[10px] ${i + 1 <= step ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                {label}
              </span>
            </div>
          ))}
        </div>

        <div className="py-4">
          {/* Step 1: Business information form */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-2">
                <Label htmlFor="b-name">Business Name *</Label>
                <Input
                  id="b-name"
                  placeholder="e.g. Modesto Coffee Co."
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  data-testid="input-business-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="b-category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-business-category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="b-desc">Description</Label>
                <Textarea
                  id="b-desc"
                  placeholder="Tell us about your business..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="h-20"
                  data-testid="input-business-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="b-address">Address</Label>
                  <Input
                    id="b-address"
                    placeholder="123 Main St"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    data-testid="input-business-address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="b-phone">Phone</Label>
                  <Input
                    id="b-phone"
                    placeholder="(209) 555-0100"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    data-testid="input-business-phone"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="b-email">Business Email (optional)</Label>
                <Input
                  id="b-email"
                  type="email"
                  placeholder="owner@business.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-business-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="b-website">Website (optional)</Label>
                <Input
                  id="b-website"
                  placeholder="https://mybusiness.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  data-testid="input-business-website"
                />
              </div>
            </div>
          )}

          {/* Step 2: reCAPTCHA verification */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 text-center space-y-4">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg mb-1">Bot Verification</h3>
                  <p className="text-sm text-muted-foreground">Complete the check to verify you're human</p>
                </div>
                <div className="flex justify-center">
                  <ReCaptcha
                    onVerify={(token) => {
                      setRecaptchaToken(token);
                    }}
                    onExpire={() => setRecaptchaToken("")}
                  />
                </div>
                {recaptchaToken && (
                  <p className="text-sm text-green-600 font-medium animate-in fade-in">Verified!</p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Success confirmation with a summary of what the listing includes */}
          {step === 3 && (
            <div className="text-center space-y-4 py-4 animate-in fade-in zoom-in duration-300">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-serif font-bold">Verified Successfully!</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Welcome to the platform, <strong>{businessName}</strong>.
                </p>
              </div>
              <div className="bg-secondary/10 p-4 rounded-lg text-left text-sm">
                <p className="font-semibold mb-1">Your listing will include:</p>
                <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                  <li>Business profile page with map location</li>
                  <li>Customer reviews and ratings</li>
                  <li>Option to add deals and coupons</li>
                </ul>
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
            <Button onClick={handleGoToCaptcha} disabled={!businessName.trim()} className="flex-1" data-testid="button-next-to-captcha">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          {step === 2 && (
            <Button onClick={handleCaptchaVerified} disabled={!recaptchaToken} className="flex-1" data-testid="button-verify-captcha">
              Continue <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          {step === 3 && (
            <Button onClick={() => businessMutation.mutate()} disabled={businessMutation.isPending} className="flex-1" data-testid="button-submit-business">
              {businessMutation.isPending ? "Submitting..." : "Publish Listing"} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
