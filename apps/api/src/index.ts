import { Hono } from "hono";
import { cors } from "hono/cors";

type Bindings = {
  DB: D1Database;
  BUCKET: R2Bucket;
  KV: KVNamespace;
  WEB_ORIGIN: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", async (c, next) => {
  const corsMiddleware = cors({ origin: c.env.WEB_ORIGIN });
  return corsMiddleware(c, next);
});

async function checkD1(db: D1Database): Promise<boolean> {
  try {
    await db.prepare("SELECT 1").first();
    return true;
  } catch {
    return false;
  }
}

async function checkR2(bucket: R2Bucket): Promise<boolean> {
  try {
    await bucket.list({ limit: 1 });
    return true;
  } catch {
    return false;
  }
}

async function checkKV(kv: KVNamespace): Promise<boolean> {
  try {
    await kv.get("__health_check__");
    return true;
  } catch {
    return false;
  }
}

app.get("/health", async (c) => {
  const [d1, r2, kv] = await Promise.all([
    checkD1(c.env.DB),
    checkR2(c.env.BUCKET),
    checkKV(c.env.KV),
  ]);

  const ok = d1 && r2 && kv;

  return c.json(
    {
      status: ok ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      bindings: { d1, r2, kv },
    },
    ok ? 200 : 503,
  );
});

export default app;
