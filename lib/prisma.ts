import service from "../service.mjs";

type LoadedDeps = ReturnType<typeof service.load>;
type DbClient = LoadedDeps["db"]["client"];

let cachedClient: DbClient | undefined;

/**
 * Returns the Prisma ORM 8 client for the service's database. Calls
 * `service.load()` on first use, so it must only be called from a page,
 * route handler or server action — never at module scope.
 */
export function getDb(): DbClient {
  if (!cachedClient) {
    cachedClient = service.load().db.client;
  }
  return cachedClient;
}
