import app from "./app";
import { logger } from "./lib/logger";
import { startWeeklyCron } from "./email/weekly-report";
import { check30DayMilestones } from "./email/milestones";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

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

  // Start weekly report cron (checks every hour; sends Monday 8AM IST)
  startWeeklyCron();

  // Start 30-day milestone cron (checks every hour)
  setInterval(() => {
    check30DayMilestones().catch((e) => logger.error({ err: e }, "30-day milestone cron error"));
  }, 60 * 60 * 1000);
});
