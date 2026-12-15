import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as authSchema from "./schema/auth-schema";
import { and, eq } from "drizzle-orm/sql/expressions/index";
import { sql } from "drizzle-orm/sql/sql";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, relations: authSchema.authRelations });

export * from "./schema/enums";
export * from "./schema/ses-tenant";
export * from "./schema/domain";
export * from "./schema/configuration-set";
export * from "./schema/ses-tenant-configuration-set";
export * from "./schema/relations";

export { authSchema, db, pool, Pool, and, eq, sql };
