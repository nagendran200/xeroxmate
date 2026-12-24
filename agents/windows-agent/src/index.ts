
import { env } from "./config/env.js";
import {
  startHeartbeat,
  stopHeartbeat,
} from "./heartbeat/heartbeat.js";
import {
  startPrinterSync,
  stopPrinterSync,
} from "./printers/printer.sync.js";

console.log("================================");
console.log("       XeroxMate Windows Agent");
console.log("================================");

console.log("Environment:", env.NODE_ENV);
console.log("API URL:", env.API_BASE_URL);
console.log(
  "Heartbeat interval:",
  env.HEARTBEAT_INTERVAL_MS,
  "ms"
);

startHeartbeat();
startPrinterSync();

function shutdown() {
  console.log("\nShutting down XeroxMate Agent...");

  stopHeartbeat();
  stopPrinterSync();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log("Agent started successfully.");
