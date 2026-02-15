import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBusinessSchema, insertReviewSchema, insertQuestionSchema, insertAnswerSchema, insertEventSchema, insertReplySchema } from "@shared/schema";

async function verifyRecaptcha(token: string): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) throw new Error("reCAPTCHA not configured");

  const verifyRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `secret=${secretKey}&response=${token}`,
  });
  const data = await verifyRes.json();
  return data.success === true;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === VERIFICATION ===
  app.post("/api/verify/recaptcha", async (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: "reCAPTCHA token required" });

    try {
      const success = await verifyRecaptcha(token);
      if (!success) return res.status(400).json({ message: "reCAPTCHA verification failed" });
      res.json({ verified: true });
    } catch {
      res.status(500).json({ message: "reCAPTCHA verification error" });
    }
  });

  // === BUSINESSES ===
  app.get("/api/businesses", async (_req, res) => {
    const businesses = await storage.getBusinesses();
    res.json(businesses);
  });

  app.get("/api/businesses/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid business ID" });

    const business = await storage.getBusinessById(id);
    if (!business) return res.status(404).json({ message: "Business not found" });
    res.json(business);
  });

  app.post("/api/businesses", async (req, res) => {
    const { recaptchaToken, ...body } = req.body;
    if (!recaptchaToken) return res.status(400).json({ message: "reCAPTCHA verification required" });
    try {
      const verified = await verifyRecaptcha(recaptchaToken);
      if (!verified) return res.status(400).json({ message: "reCAPTCHA verification failed" });
    } catch {
      return res.status(500).json({ message: "reCAPTCHA verification error" });
    }

    const result = insertBusinessSchema.safeParse(body);
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const business = await storage.createBusiness(result.data);
    res.status(201).json(business);
  });

  // === REVIEWS ===
  app.get("/api/businesses/:id/reviews", async (req, res) => {
    const businessId = parseInt(req.params.id);
    if (isNaN(businessId)) return res.status(400).json({ message: "Invalid business ID" });

    const reviews = await storage.getReviewsByBusinessId(businessId);
    res.json(reviews);
  });

  app.post("/api/businesses/:id/reviews", async (req, res) => {
    const businessId = parseInt(req.params.id);
    if (isNaN(businessId)) return res.status(400).json({ message: "Invalid business ID" });

    const { recaptchaToken, ...body } = req.body;
    if (!recaptchaToken) return res.status(400).json({ message: "reCAPTCHA verification required" });
    try {
      const verified = await verifyRecaptcha(recaptchaToken);
      if (!verified) return res.status(400).json({ message: "reCAPTCHA verification failed" });
    } catch {
      return res.status(500).json({ message: "reCAPTCHA verification error" });
    }

    const business = await storage.getBusinessById(businessId);
    if (!business) return res.status(404).json({ message: "Business not found" });

    const result = insertReviewSchema.safeParse({ ...body, businessId });
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const review = await storage.createReview(result.data);
    res.status(201).json(review);
  });

  // === QUESTIONS ===
  app.get("/api/questions", async (_req, res) => {
    const allQuestions = await storage.getQuestions();
    const questionsWithCounts = await Promise.all(
      allQuestions.map(async (q) => ({
        ...q,
        answerCount: await storage.getAnswerCountByQuestionId(q.id),
      }))
    );
    res.json(questionsWithCounts);
  });

  app.post("/api/questions", async (req, res) => {
    const { recaptchaToken, ...body } = req.body;
    if (!recaptchaToken) return res.status(400).json({ message: "reCAPTCHA verification required" });
    try {
      const verified = await verifyRecaptcha(recaptchaToken);
      if (!verified) return res.status(400).json({ message: "reCAPTCHA verification failed" });
    } catch {
      return res.status(500).json({ message: "reCAPTCHA verification error" });
    }

    const result = insertQuestionSchema.safeParse(body);
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const question = await storage.createQuestion(result.data);
    res.status(201).json(question);
  });

  app.post("/api/questions/:id/like", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid question ID" });

    const question = await storage.likeQuestion(id);
    if (!question) return res.status(404).json({ message: "Question not found" });
    res.json(question);
  });

  app.post("/api/questions/:id/unlike", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid question ID" });

    const question = await storage.unlikeQuestion(id);
    if (!question) return res.status(404).json({ message: "Question not found" });
    res.json(question);
  });

  // === ANSWERS ===
  app.get("/api/questions/:id/answers", async (req, res) => {
    const questionId = parseInt(req.params.id);
    if (isNaN(questionId)) return res.status(400).json({ message: "Invalid question ID" });

    const questionAnswers = await storage.getAnswersByQuestionId(questionId);
    res.json(questionAnswers);
  });

  app.post("/api/questions/:id/answers", async (req, res) => {
    const questionId = parseInt(req.params.id);
    if (isNaN(questionId)) return res.status(400).json({ message: "Invalid question ID" });

    const result = insertAnswerSchema.safeParse({ ...req.body, questionId });
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const answer = await storage.createAnswer(result.data);
    res.status(201).json(answer);
  });

  // === REPLIES ===
  app.get("/api/reviews/:id/replies", async (req, res) => {
    const reviewId = parseInt(req.params.id);
    if (isNaN(reviewId)) return res.status(400).json({ message: "Invalid review ID" });

    const reviewReplies = await storage.getRepliesByReviewId(reviewId);
    res.json(reviewReplies);
  });

  app.post("/api/reviews/:id/replies", async (req, res) => {
    const reviewId = parseInt(req.params.id);
    if (isNaN(reviewId)) return res.status(400).json({ message: "Invalid review ID" });

    const result = insertReplySchema.safeParse({ ...req.body, reviewId });
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const reply = await storage.createReply(result.data);
    res.status(201).json(reply);
  });

  // === EVENTS ===
  app.get("/api/events", async (_req, res) => {
    const allEvents = await storage.getEvents();
    res.json(allEvents);
  });

  app.post("/api/events", async (req, res) => {
    const { recaptchaToken, ...body } = req.body;
    if (!recaptchaToken) return res.status(400).json({ message: "reCAPTCHA verification required" });
    try {
      const verified = await verifyRecaptcha(recaptchaToken);
      if (!verified) return res.status(400).json({ message: "reCAPTCHA verification failed" });
    } catch {
      return res.status(500).json({ message: "reCAPTCHA verification error" });
    }

    const result = insertEventSchema.safeParse(body);
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const event = await storage.createEvent(result.data);
    res.status(201).json(event);
  });

  return httpServer;
}
