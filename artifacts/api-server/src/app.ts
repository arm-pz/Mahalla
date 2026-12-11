import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type ErrorRequestHandler, type Express } from "express";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { loadSession } from "./lib/auth";
import { HttpError } from "./lib/http";
import { sameOriginWrites } from "./middlewares/sameOrigin";

const app: Express = express();

app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(sameOriginWrites);
app.use(loadSession);

app.use("/api", router);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Single-service production: serve the built Mahalla SPA from this process.
// dist/index.mjs sits in artifacts/api-server/dist, the bundle in
// artifacts/mahalla/dist/public. STATIC_DIR overrides the location.
if (process.env["NODE_ENV"] === "production") {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const staticDir = path.resolve(process.env["STATIC_DIR"] ?? path.join(here, "../../mahalla/dist/public"));
  const indexHtml = path.join(staticDir, "index.html");
  if (existsSync(indexHtml)) {
    app.use(
      "/assets",
      express.static(path.join(staticDir, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }),
    );
    app.use(express.static(staticDir, { index: false, maxAge: "1h" }));
    // SPA fallback: any other GET renders the app shell; wouter routes client-side.
    app.get("/{*splat}", (_req, res) => {
      res.set("Cache-Control", "no-cache");
      res.sendFile(indexHtml);
    });
    logger.info({ staticDir }, "Serving Mahalla frontend");
  } else {
    logger.warn({ staticDir }, "Frontend bundle not found; serving the API only. Run `pnpm run build` first.");
  }
}

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (err && typeof err === "object" && "status" in err && err.status === 404 && "expose" in err) {
    res.status(404).end();
    return;
  }
  if (err && typeof err === "object" && "type" in err && err.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }
  req.log.error({ err }, "Unhandled error");
  res.status(500).json({ error: "Something went wrong. Please try again." });
};
app.use(errorHandler);

export default app;
