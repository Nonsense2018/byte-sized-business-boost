// Dialog for asking a new question in the community Q&A section
// Uses the same two-step flow as reviews: fill out form -> verify with reCAPTCHA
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
import { MessageCircle, Send, ShieldCheck, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ReCaptcha from "@/components/ui/ReCaptcha";

export default function AskQuestionDialog() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [question, setQuestion] = useState("");
  const [tags, setTags] = useState("");
  const [author, setAuthor] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");

  // Posts the question to our API - splits comma-separated tags into an array
  const questionMutation = useMutation({
    mutationFn: async () => {
      const tagArray = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await apiRequest("POST", "/api/questions", {
        author: author || "Anonymous",
        question,
        tags: tagArray,
        createdAt: new Date().toISOString(),
        recaptchaToken,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      toast({
        title: "Question Posted",
        description: "Your question has been shared with the community!",
      });
      setOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message || "Failed to post question. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setStep(1);
    setQuestion("");
    setTags("");
    setAuthor("");
    setRecaptchaToken("");
  };

  const handleNext = () => {
    if (!question.trim()) {
      toast({
        title: "Question required",
        description: "Please enter your question.",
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
    questionMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2" data-testid="button-ask-question">
          <MessageCircle className="w-4 h-4" /> Ask Question
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Ask the Community</DialogTitle>
          <DialogDescription>
            {step === 1 && "Get recommendations and answers from locals."}
            {step === 2 && "Verify you're not a robot before posting."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Step 1: Name, question text, and optional tags */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
              <div className="space-y-2">
                <Label htmlFor="author">Your Name</Label>
                <Input
                  id="author"
                  placeholder="e.g. John D."
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  data-testid="input-question-author"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question">Your Question</Label>
                <Textarea
                  id="question"
                  placeholder="e.g. Best place for gluten-free pizza?"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="h-24"
                  data-testid="input-question-text"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (optional)</Label>
                <Input
                  id="tags"
                  placeholder="e.g. Food, Dining, Pizza"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  data-testid="input-question-tags"
                />
                <p className="text-xs text-muted-foreground">Comma separated</p>
              </div>
            </div>
          )}

          {/* Step 2: reCAPTCHA bot check */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 text-center space-y-4">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg mb-1">Quick Verification</h3>
                  <p className="text-sm text-muted-foreground">Complete the check below to post your question</p>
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
          <Button
            onClick={step === 1 ? handleNext : handleSubmit}
            disabled={questionMutation.isPending || (step === 2 && !recaptchaToken)}
            className="flex-1"
            data-testid="button-submit-question"
          >
            {step === 1 ? "Next" : questionMutation.isPending ? "Posting..." : "Post Question"}
            {step === 1 ? null : <Send className="w-4 h-4 ml-2" />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
