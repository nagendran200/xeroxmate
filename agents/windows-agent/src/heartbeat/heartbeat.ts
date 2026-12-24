
import { env } from "../config/env.js";

let heartbeatTimer: NodeJS.Timeout | undefined;
let heartbeatInProgress = false;

async function sendHeartbeat(): Promise<void> {
  if (heartbeatInProgress) return;

  heartbeatInProgress = true;

  try {
    const baseUrl = env.API_BASE_URL.replace(/\/+$/, "");

    const response = await fetch(
      `${baseUrl}/api/agents/heartbeat`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.AGENT_TOKEN}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10000),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${JSON.stringify(result)}`
      );
    }

    console.log(
      `[Heartbeat] Success: ${JSON.stringify(result)}`
    );
  } catch (error) {
    console.error(
      "[Heartbeat] Failed:",
      error instanceof Error ? error.message : error
    );
  } finally {
    heartbeatInProgress = false;
  }
}

export function startHeartbeat(): void {
  if (heartbeatTimer) return;

  console.log("[Heartbeat] Starting heartbeat service");

  void sendHeartbeat();

  heartbeatTimer = setInterval(() => {
    void sendHeartbeat();
  }, env.HEARTBEAT_INTERVAL_MS);
}

export function stopHeartbeat(): void {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = undefined;
  }

  console.log("[Heartbeat] Service stopped");
}
