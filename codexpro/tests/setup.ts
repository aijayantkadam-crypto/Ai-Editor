import "dotenv/config";

process.env.DATABASE_URL ??= "postgres://localhost:5432/test";
