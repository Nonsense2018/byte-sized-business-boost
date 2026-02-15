// Storage layer - all database operations go through here
// We use an interface so we could swap out the database if we ever needed to
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";
import {
  businesses, reviews, questions, answers, events, replies,
  type Business, type InsertBusiness,
  type Review, type InsertReview,
  type Question, type InsertQuestion,
  type Answer, type InsertAnswer,
  type Event, type InsertEvent,
  type Reply, type InsertReply,
} from "@shared/schema";

// Interface that defines all the CRUD operations our app needs
// Every method returns a Promise since database calls are async
export interface IStorage {
  getBusinesses(): Promise<Business[]>;
  getBusinessById(id: number): Promise<Business | undefined>;
  createBusiness(data: InsertBusiness): Promise<Business>;

  getReviewsByBusinessId(businessId: number): Promise<Review[]>;
  createReview(data: InsertReview): Promise<Review>;

  getQuestions(): Promise<Question[]>;
  createQuestion(data: InsertQuestion): Promise<Question>;
  likeQuestion(id: number): Promise<Question | undefined>;
  unlikeQuestion(id: number): Promise<Question | undefined>;

  getAnswersByQuestionId(questionId: number): Promise<Answer[]>;
  createAnswer(data: InsertAnswer): Promise<Answer>;
  getAnswerCountByQuestionId(questionId: number): Promise<number>;

  getEvents(): Promise<Event[]>;
  createEvent(data: InsertEvent): Promise<Event>;

  getRepliesByReviewId(reviewId: number): Promise<Reply[]>;
  createReply(data: InsertReply): Promise<Reply>;
}

// The actual implementation that talks to our PostgreSQL database using Drizzle
export class DatabaseStorage implements IStorage {
  async getBusinesses(): Promise<Business[]> {
    return db.select().from(businesses);
  }

  async getBusinessById(id: number): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async createBusiness(data: InsertBusiness): Promise<Business> {
    const [business] = await db.insert(businesses).values(data).returning();
    return business;
  }

  async getReviewsByBusinessId(businessId: number): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.businessId, businessId));
  }

  // When someone leaves a review, we also recalculate the business's average rating
  // and update the review count - keeps the rating on the business card always up to date
  async createReview(data: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(data).returning();

    const allReviews = await this.getReviewsByBusinessId(data.businessId);
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await db.update(businesses)
      .set({
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length,
      })
      .where(eq(businesses.id, data.businessId));

    return review;
  }

  // Questions sorted newest first so the community page shows recent stuff at the top
  async getQuestions(): Promise<Question[]> {
    return db.select().from(questions).orderBy(desc(questions.id));
  }

  async createQuestion(data: InsertQuestion): Promise<Question> {
    const [question] = await db.insert(questions).values(data).returning();
    return question;
  }

  // Incrementing likes directly in SQL so we don't have race conditions
  async likeQuestion(id: number): Promise<Question | undefined> {
    const [question] = await db.update(questions)
      .set({ likes: sql`${questions.likes} + 1` })
      .where(eq(questions.id, id))
      .returning();
    return question;
  }

  // Had to use sql template literal here because Drizzle doesn't have a built-in GREATEST function
  // GREATEST makes sure likes never go below 0 (can't have negative likes)
  async unlikeQuestion(id: number): Promise<Question | undefined> {
    const [question] = await db.update(questions)
      .set({ likes: sql`GREATEST(${questions.likes} - 1, 0)` })
      .where(eq(questions.id, id))
      .returning();
    return question;
  }

  async getAnswersByQuestionId(questionId: number): Promise<Answer[]> {
    return db.select().from(answers).where(eq(answers.questionId, questionId));
  }

  async createAnswer(data: InsertAnswer): Promise<Answer> {
    const [answer] = await db.insert(answers).values(data).returning();
    return answer;
  }

  // Just counts the answers instead of fetching them all - more efficient for the questions list
  async getAnswerCountByQuestionId(questionId: number): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(answers)
      .where(eq(answers.questionId, questionId));
    return Number(result[0]?.count ?? 0);
  }

  async getEvents(): Promise<Event[]> {
    return db.select().from(events);
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(data).returning();
    return event;
  }

  async getRepliesByReviewId(reviewId: number): Promise<Reply[]> {
    return db.select().from(replies).where(eq(replies.reviewId, reviewId));
  }

  async createReply(data: InsertReply): Promise<Reply> {
    const [reply] = await db.insert(replies).values(data).returning();
    return reply;
  }
}

// Single storage instance used across the whole app
export const storage = new DatabaseStorage();
