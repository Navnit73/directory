import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Ensure .env is loaded before creating pool in standalone scripts
function loadEnv() {
  const envFiles = [".env", ".env.local", ".env.production"];
  for (const file of envFiles) {
    const filePath = path.resolve(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      content.split("\n").forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
          const [key, ...vals] = trimmed.split("=");
          const k = key.trim();
          const rawVal = vals.join("=").trim();
          const cleanVal = rawVal.replace(/^["']|["']$/g, "");
          if (k && (!process.env[k] || process.env[k] === "")) {
            process.env[k] = cleanVal;
          }
        }
      });
    }
  }
}
loadEnv();

function createPgPool(connectionString: string) {
  let cleanUrl = connectionString.trim();
  if (
    (cleanUrl.startsWith('"') && cleanUrl.endsWith('"')) ||
    (cleanUrl.startsWith("'") && cleanUrl.endsWith("'"))
  ) {
    cleanUrl = cleanUrl.slice(1, -1).trim();
  }

  try {
    const parsed = new URL(cleanUrl);
    const user = parsed.username ? decodeURIComponent(parsed.username) : undefined;
    const password = parsed.password ? decodeURIComponent(parsed.password) : undefined;
    const host = parsed.hostname || "localhost";
    const port = parsed.port ? parseInt(parsed.port, 10) : 5432;
    const database = parsed.pathname ? parsed.pathname.replace(/^\//, "") : undefined;

    return new Pool({
      user,
      password,
      host,
      port,
      database,
      ssl: parsed.searchParams.get("sslmode") === "require" ? { rejectUnauthorized: false } : false,
    });
  } catch {
    return new Pool({ connectionString: cleanUrl });
  }
}

const rawUrl = process.env.DATABASE_URL || "postgresql://postgres@127.0.0.1:5432/takemyspot?schema=public";
const pool = createPgPool(rawUrl);
const adapter = new PrismaPg(pool);

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

