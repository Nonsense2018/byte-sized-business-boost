import { pgTable, text, varchar, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

export const businesses = pgTable("businesses", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  image: text("image").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  deal: text("deal"),
  verified: boolean("verified").notNull().default(false),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  email: text("email"),
  website: text("website"),
});

export const reviews = pgTable("reviews", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  businessId: integer("business_id").notNull(),
  userName: text("user_name").notNull(),
  rating: integer("rating").notNull(),
  text: text("text").notNull(),
  email: text("email").notNull(),
  date: text("date").notNull(),
});

export const questions = pgTable("questions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  author: text("author").notNull(),
  question: text("question").notNull(),
  tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
  likes: integer("likes").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const answers = pgTable("answers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  questionId: integer("question_id").notNull(),
  author: text("author").notNull(),
  text: text("text").notNull(),
  createdAt: text("created_at").notNull(),
});

export const events = pgTable("events", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  date: text("date").notNull(),
  location: text("location").notNull(),
  image: text("image").notNull(),
  category: text("category").notNull(),
});

export const insertBusinessSchema = createInsertSchema(businesses).omit({ id: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true });
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true, likes: true });
export const insertAnswerSchema = createInsertSchema(answers).omit({ id: true });
export const replies = pgTable("replies", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  reviewId: integer("review_id").notNull(),
  author: text("author").notNull(),
  text: text("text").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export const insertReplySchema = createInsertSchema(replies).omit({ id: true });

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Answer = typeof answers.$inferSelect;
export type InsertAnswer = z.infer<typeof insertAnswerSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Reply = typeof replies.$inferSelect;
export type InsertReply = z.infer<typeof insertReplySchema>;
