import app from "./app";
import { logger } from "./lib/logger";
import { rollDemoPrayerTimes, seedDemoData } from "./lib/seed";

// Render, Railway and Koyeb inject PORT; fall back for a plain `pnpm start`.
const rawPort = process.env["PORT"] ?? "8080";

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  seedDemoData()
    .then(rollDemoPrayerTimes)
    .catch((err) => logger.error({ err }, "Demo seed failed"));
  setInterval(
    () => {
      rollDemoPrayerTimes().catch((err) => logger.error({ err }, "Demo roll failed"));
    },
    30 * 60 * 1000,
  ).unref();
});
