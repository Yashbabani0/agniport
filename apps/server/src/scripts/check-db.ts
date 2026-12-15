import { db, sql } from "database";
import { logger } from "../config/logger";

async function main(): Promise<void> {
  logger.info("Checking PostgreSQL connectivity");

  const connection = await db.execute(sql`
    SELECT
      current_database() AS database,
      current_schema() AS schema,
      current_user AS database_user
  `);

  console.log("Database connection:", connection);

  const tables = await db.execute(sql`
    SELECT table_schema, table_name
    FROM information_schema.tables
    WHERE table_name IN (
      'organization',
      'ses_tenant',
      'domain',
      'configuration_set',
      'ses_tenant_configuration_set'
    )
    ORDER BY table_name
  `);

  console.log("Existing tables:", tables);

  const indexes = await db.execute(sql`
    SELECT indexname, indexdef
    FROM pg_indexes
    WHERE tablename = 'configuration_set'
  `);

  console.log("Configuration set indexes:", indexes);

  logger.info("Database connectivity check completed");
}

try {
  await main();
} catch (error: unknown) {
  console.error("Database check failed:", error);

  if (error instanceof Error) {
    console.error("Underlying cause:", error.cause);
  }

  process.exitCode = 1;
}
