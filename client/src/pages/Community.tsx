import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ThumbsUp, Send, ChevronDown, ChevronUp, Calendar } from "lucide-react";
import SubmitEventDialog from "@/components/community/SubmitEventDialog";
import AskQuestionDialog from "@/components/community/AskQuestionDialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Event, Question, Answer } from "@shared/schema";
import { useLikes } from "@/hooks/useLikes";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface QuestionWithAnswerCount extends Question {
  answerCount: number;
}

// Individual Q&A card - expands to show answers and a form to post your own
function QuestionCard({ q, liked, onLike }: { q: QuestionWithAnswerCount; liked: boolean; onLike: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const [answerAuthor, setAnswerAuthor] = useState("");

  // Only fetches answers when the card is expanded (enabled: expanded) to save bandwidth
  const { data: answers = [], isLoading: answersLoading } = useQuery<Answer[]>({
    queryKey: [`/api/questions/${q.id}/answers`],
    enabled: expanded,
  });

  // Mutation for posting a new answer to this question
  const answerMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/questions/${q.id}/answers`, {
        questionId: q.id,
        author: answerAuthor.trim() || "Anonymous",
        text: answerText.trim(),
        createdAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/questions/${q.id}/answers`] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setAnswerText("");
      setAnswerAuthor("");
      toast({
        title: "Answer Posted",
        description: "Your answer has been shared!",
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message || "Failed to post answer.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitAnswer = () => {
    if (!answerText.trim()) {
      toast({
        title: "Answer required",
        description: "Please write your answer.",
        variant: "destructive",
      });
      return;
    }
    answerMutation.mutate();
  };

  return (
    <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-[10px]">{q.author[0]}</AvatarFallback>
          </Avatar>
          <span className="text-xs font-medium text-muted-foreground">{q.author} asked:</span>
        </div>
        <h3 className="font-medium text-foreground mb-3 leading-snug">
          {q.question}
        </h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {q.tags.map(tag => (
            <Badge key={tag} variant="secondary" className="text-[10px] h-5 px-1.5">
              {tag}
            </Badge>
          ))}
        </div>
        {/* Answer count toggle and like button */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground border-t pt-3">
          <button
            className="flex items-center gap-1 hover:text-primary transition-colors"
            onClick={() => setExpanded(!expanded)}
            data-testid={`button-answers-${q.id}`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> {q.answerCount} {q.answerCount === 1 ? "Answer" : "Answers"}
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
          <button
            className={`flex items-center gap-1 transition-colors ${
              liked ? "text-primary font-semibold" : "hover:text-primary"
            }`}
            onClick={onLike}
            data-testid={`button-like-${q.id}`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${liked ? "fill-primary" : ""}`} /> {q.likes} {q.likes === 1 ? "Like" : "Likes"}
          </button>
        </div>

        {/* Expandable answers section - slides in with animation */}
        {expanded && (
          <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
            {answersLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : answers.length > 0 ? (
              <div className="space-y-3">
                {answers.map((a) => (
                  <div key={a.id} className="bg-muted/50 rounded-lg p-3 text-sm" data-testid={`answer-${a.id}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <Avatar className="w-5 h-5">
                        <AvatarFallback className="text-[9px]">{a.author[0]}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-xs">{a.author}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-muted-foreground ml-7">{a.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-2">No answers yet. Be the first to respond!</p>
            )}

            {/* Answer submission form */}
            <div className="border-t pt-3 space-y-2">
              <Input
                placeholder="Your name (optional)"
                value={answerAuthor}
                onChange={(e) => setAnswerAuthor(e.target.value)}
                className="h-8 text-sm"
                data-testid={`input-answer-author-${q.id}`}
              />
              <div className="flex gap-2">
                <Textarea
                  placeholder="Write your answer..."
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  className="min-h-[60px] text-sm flex-1"
                  data-testid={`input-answer-text-${q.id}`}
                />
              </div>
              <Button
                size="sm"
                onClick={handleSubmitAnswer}
                disabled={!answerText.trim() || answerMutation.isPending}
                className="w-full gap-1"
                data-testid={`button-submit-answer-${q.id}`}
              >
                {answerMutation.isPending ? "Posting..." : "Post Answer"} <Send className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Community() {
  const queryClient = useQueryClient();
  const { isLiked, toggleLike } = useLikes();

  // Fetch events and questions from the API
  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const { data: questions = [], isLoading: questionsLoading } = useQuery<QuestionWithAnswerCount[]>({
    queryKey: ["/api/questions"],
  });

  // Like/unlike mutation with optimistic updates
  // We update the UI immediately then sync with the server, and roll back if it fails
  const likeMutation = useMutation({
    mutationFn: async (questionId: number) => {
      const wasLiked = isLiked(questionId);
      toggleLike(questionId);

      // Optimistically update the like count in the cache right away
      queryClient.setQueryData<QuestionWithAnswerCount[]>(["/api/questions"], (old) =>
        old?.map((q) =>
          q.id === questionId
            ? { ...q, likes: wasLiked ? Math.max(0, q.likes - 1) : q.likes + 1 }
            : q
        )
      );

      try {
        if (wasLiked) {
          await apiRequest("POST", `/api/questions/${questionId}/unlike`);
        } else {
          await apiRequest("POST", `/api/questions/${questionId}/like`);
        }
      } catch (err) {
        // Roll back the optimistic update if the server request fails
        toggleLike(questionId);
        queryClient.setQueryData<QuestionWithAnswerCount[]>(["/api/questions"], (old) =>
          old?.map((q) =>
            q.id === questionId
              ? { ...q, likes: wasLiked ? q.likes + 1 : Math.max(0, q.likes - 1) }
              : q
          )
        );
        throw err;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
    },
  });

  return (
    <div className="container mx-auto px-4 py-8 animate-in fade-in duration-500">
      <div className="mb-12 flex flex-col md:flex-row justify-between items-end gap-6 border-b pb-8">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-serif font-bold mb-4 text-foreground">Community Board</h1>
          <p className="text-muted-foreground text-lg">
            Stay connected with local events, ask questions, and share your favorite spots in Modesto.
          </p>
        </div>
      </div>

      {/* Two-column layout: events on the left (wider), Q&A on the right */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-serif font-bold">Upcoming Events in Modesto</h2>
            <Button variant="outline">View All</Button>
          </div>

          {/* Events grid with loading skeletons */}
          {eventsLoading ? (
            <div className="grid sm:grid-cols-2 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-6">
              {events.map((event) => (
                <Card key={event.id} className="overflow-hidden group hover:shadow-lg transition-all border-none shadow-md">
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={event.image} 
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <Badge className="absolute top-3 left-3 bg-background/90 text-foreground hover:bg-background">
                      {event.category}
                    </Badge>
                  </div>
                  <CardContent className="p-5">
                    <div className="text-sm font-semibold text-primary mb-1">{event.date}</div>
                    <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">
                      {event.title}
                    </h3>
                    <p className="text-muted-foreground text-sm flex items-center gap-1">
                      <span className="inline-block w-2 h-2 rounded-full bg-muted-foreground/50" />
                      {event.location}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Call-to-action banner for submitting events */}
          <div className="bg-primary/5 rounded-2xl p-8 border border-primary/10">
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              <div className="bg-primary/10 p-4 rounded-full">
                <Calendar className="w-8 h-8 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-serif font-bold text-xl mb-2">Hosting an event?</h3>
                <p className="text-muted-foreground">Share it with the community and reach more locals.</p>
              </div>
              <SubmitEventDialog />
            </div>
          </div>
        </div>

        {/* Q&A sidebar */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-serif font-bold">Local Q&A</h2>
            <AskQuestionDialog />
          </div>

          {questionsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  q={q}
                  liked={isLiked(q.id)}
                  onLike={() => likeMutation.mutate(q.id)}
                />
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
