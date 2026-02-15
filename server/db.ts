// Database connection setup - connects to our PostgreSQL database using the DATABASE_URL env variable
// We use pg for the connection pool and Drizzle as the ORM on top of it
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set. Did you forget to provision a database?");
}

// Pool manages multiple connections so we don't open/close a new one for every query
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });
