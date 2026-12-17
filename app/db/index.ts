import { SQL } from "bun";
import { drizzle } from "drizzle-orm/bun-sql";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const client = new SQL(connectionString);

export const db = drizzle({ client });
