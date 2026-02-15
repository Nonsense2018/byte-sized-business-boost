// Dialog for submitting community events - same two-step pattern as reviews and questions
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Calendar, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ReCaptcha from "@/components/ui/ReCaptcha";

const EVENT_CATEGORIES = ["Event", "Workshop", "Wellness", "Food", "Music", "Community"];

export default function SubmitEventDialog() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");

  const resetForm = () => {
    setStep(1);
    setTitle("");
    setDate("");
    setTime("");
    setLocation("");
    setCategory("");
    setImageUrl("");
    setRecaptchaToken("");
  };

  // Formats the date into a human-readable string like "Sat, Feb 15 • 10:00 AM"
  const eventMutation = useMutation({
    mutationFn: async () => {
      const dateObj = new Date(date);
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const formattedDate = `${dayNames[dateObj.getUTCDay()]}, ${monthNames[dateObj.getUTCMonth()]} ${dateObj.getUTCDate()} • ${time || "TBD"}`;

      await apiRequest("POST", "/api/events", {
        title,
        date: formattedDate,
        location: location || "Modesto, CA",
        image: imageUrl || "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=800",
        category: category || "Event",
        recaptchaToken,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event Submitted!",
        description: "Your event is now visible to the community.",
      });
      setOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message || "Failed to submit event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Basic validation before going to the captcha step
  const handleNext = () => {
    if (!title.trim()) {
      toast({ title: "Title required", description: "Please enter an event title.", variant: "destructive" });
      return;
    }
    if (!date) {
      toast({ title: "Date required", description: "Please select a date.", variant: "destructive" });
      return;
    }
    setRecaptchaToken("");
    setStep(2);
  };

  const handleSubmit = () => {
    if (!recaptchaToken) {
      toast({ title: "Verification Required", description: "Please complete the reCAPTCHA verification.", variant: "destructive" });
      return;
    }
    eventMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button className="gap-2" data-testid="button-submit-event">
          <Calendar className="w-4 h-4" /> Submit Event
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Submit an Event</DialogTitle>
          <DialogDescription>
            {step === 1 && "Share a local event with the Modesto community."}
            {step === 2 && "Verify you're not a robot before posting."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Step 1: Event details form */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
              <div className="space-y-2">
                <Label htmlFor="event-title">Event Title *</Label>
                <Input
                  id="event-title"
                  placeholder="e.g. Downtown Farmers Market"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  data-testid="input-event-title"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="event-date">Date *</Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    data-testid="input-event-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-time">Time</Label>
                  <Input
                    id="event-time"
                    placeholder="e.g. 10:00 AM"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    data-testid="input-event-time"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-location">Location</Label>
                <Input
                  id="event-location"
                  placeholder="e.g. Graceada Park"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  data-testid="input-event-location"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-event-category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-image">Image URL (optional)</Label>
                <Input
                  id="event-image"
                  placeholder="https://example.com/photo.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  data-testid="input-event-image"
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
                  <h3 className="font-serif font-bold text-lg mb-1">Quick Verification</h3>
                  <p className="text-sm text-muted-foreground">Complete the check below to submit your event</p>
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
            <Button onClick={handleNext} className="flex-1" data-testid="button-event-next">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          {step === 2 && (
            <Button
              onClick={handleSubmit}
              disabled={!recaptchaToken || eventMutation.isPending}
              className="flex-1"
              data-testid="button-event-submit"
            >
              {eventMutation.isPending ? "Submitting..." : "Submit Event"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
