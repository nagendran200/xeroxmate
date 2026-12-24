
import { env } from "../config/env.js";
import { discoverPrinters } from "./printer.discovery.js";

interface RegisteredPrinter {
  id: string;
  systemName: string;
  status: "ONLINE" | "OFFLINE" | "ERROR";
}

let syncInProgress = false;
let syncTimer: NodeJS.Timeout | undefined;

const SYNC_INTERVAL_MS = 30_000;

function getBaseUrl(): string {
  return env.API_BASE_URL.replace(/\/+$/, "");
}

async function apiRequest(
  path: string,
  method: string = "GET",
  body?: unknown
): Promise<any> {
  const response = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.AGENT_TOKEN}`,
      "Content-Type": "application/json",
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
    signal: AbortSignal.timeout(10000),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status}: ${JSON.stringify(result)}`
    );
  }

  return result;
}

export async function syncPrinters(): Promise<void> {
  if (syncInProgress) {
    console.log("[Printer Sync] Previous sync still running.");
    return;
  }

  syncInProgress = true;

  try {
    console.log("[Printer Sync] Checking printers...");

    const printers = await discoverPrinters();

    console.log(`[Printer Sync] Discovered: ${printers.length}`);

    // Register or update discovered printers.
    for (const printer of printers) {
      try {
        await apiRequest("/api/printers/register", "POST", {
          name: printer.name,
          systemName: printer.systemName,
          status: printer.status,
          supportsColor: printer.supportsColor,
          supportsDuplex: printer.supportsDuplex,
          paperSizes: printer.paperSizes,
        });

        console.log(
          `[Printer Sync] ${printer.name}: ${printer.status}`
        );
      } catch (error) {
        console.error(
          `[Printer Sync] Registration failed: ${printer.name}`,
          error instanceof Error ? error.message : error
        );
      }
    }

    // Get all printers registered to this agent.
    const response = await apiRequest("/api/printers/agent/me");

    const registeredPrinters: RegisteredPrinter[] =
      response.data ?? [];

    const discoveredNames = new Set(
      printers.map((printer) => printer.systemName)
    );

    // Mark printers missing from the OS as OFFLINE.
    for (const registered of registeredPrinters) {
      if (!discoveredNames.has(registered.systemName)) {
        if (registered.status === "OFFLINE") continue;

        try {
          await apiRequest(
            `/api/printers/${registered.id}/status`,
            "PATCH",
            { status: "OFFLINE" }
          );

          console.log(
            `[Printer Sync] ${registered.systemName}: OFFLINE`
          );
        } catch (error) {
          console.error(
            `[Printer Sync] Status update failed: ${registered.systemName}`,
            error instanceof Error ? error.message : error
          );
        }
      }
    }

    console.log("[Printer Sync] Synchronization completed.");
  } catch (error) {
    console.error(
      "[Printer Sync] Synchronization failed:",
      error instanceof Error ? error.message : error
    );
  } finally {
    syncInProgress = false;
  }
}

export function startPrinterSync(): void {
  if (syncTimer) return;

  console.log("[Printer Sync] Starting automatic monitoring.");

  void syncPrinters();

  syncTimer = setInterval(() => {
    void syncPrinters();
  }, SYNC_INTERVAL_MS);
}

export function stopPrinterSync(): void {
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = undefined;
  }

  console.log("[Printer Sync] Monitoring stopped.");
}
