// All the API routes for our app - this is where the frontend talks to the backend
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBusinessSchema, insertReviewSchema, insertQuestionSchema, insertAnswerSchema, insertEventSchema, insertReplySchema } from "@shared/schema";

// reCAPTCHA verification - sends token to Google's API to make sure it's a real person
// Without this, bots could spam our forms with fake businesses and reviews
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
  // Standalone endpoint so the frontend can verify reCAPTCHA before submitting forms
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
  // GET all businesses for the discover/home page, POST to add a new listing
  app.get("/api/businesses", async (_req, res) => {
    const businesses = await storage.getBusinesses();
    res.json(businesses);
  });

  // Get a single business by ID - used on the business detail page
  app.get("/api/businesses/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid business ID" });

    const business = await storage.getBusinessById(id);
    if (!business) return res.status(404).json({ message: "Business not found" });
    res.json(business);
  });

  // Creating a new business listing - requires reCAPTCHA + validates data with Zod
  app.post("/api/businesses", async (req, res) => {
    // Pull out the reCAPTCHA token from the body, keep the rest as the business data
    const { recaptchaToken, ...body } = req.body;
    if (!recaptchaToken) return res.status(400).json({ message: "reCAPTCHA verification required" });
    try {
      const verified = await verifyRecaptcha(recaptchaToken);
      if (!verified) return res.status(400).json({ message: "reCAPTCHA verification failed" });
    } catch {
      return res.status(500).json({ message: "reCAPTCHA verification error" });
    }

    // Validate the data against our schema - catches things like missing fields or wrong types
    const result = insertBusinessSchema.safeParse(body);
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const business = await storage.createBusiness(result.data);
    res.status(201).json(business);
  });

  // === REVIEWS ===
  // Reviews are tied to a specific business via the URL param
  app.get("/api/businesses/:id/reviews", async (req, res) => {
    const businessId = parseInt(req.params.id);
    if (isNaN(businessId)) return res.status(400).json({ message: "Invalid business ID" });

    const reviews = await storage.getReviewsByBusinessId(businessId);
    res.json(reviews);
  });

  // Posting a review - also requires reCAPTCHA so people can't spam reviews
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

    // Make sure the business actually exists before letting someone review it
    const business = await storage.getBusinessById(businessId);
    if (!business) return res.status(404).json({ message: "Business not found" });

    const result = insertReviewSchema.safeParse({ ...body, businessId });
    if (!result.success) return res.status(400).json({ message: "Invalid data", errors: result.error.issues });

    const review = await storage.createReview(result.data);
    res.status(201).json(review);
  });

  // === QUESTIONS ===
  // Community Q&A - we also attach the answer count to each question so the frontend knows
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

  // Like/unlike endpoints for questions - pretty simple, just increment or decrement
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
  // Answers are nested under questions, so the URL looks like /api/questions/:id/answers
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
  // Replies to reviews - similar pattern to answers on questions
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
  // Local events - farmers markets, workshops, etc.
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
