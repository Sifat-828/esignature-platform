import { drizzle } from "drizzle-orm/postgres-js";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { neon, neonConfig } from "@neondatabase/serverless";
import postgres from "postgres";
import * as schema from "./schema";

// Fix for Edge runtime
neonConfig.fetchConnectionCache = true;

const connectionString = process.env.DATABASE_URL || "";

// Export db instance
export const db =
    process.env.NODE_ENV === "production" || process.env.NEXT_RUNTIME === "edge"
        ? drizzleNeon(neon(connectionString), { schema })
        : drizzle(postgres(connectionString), { schema });

// Export schema
export * from "./schema";
