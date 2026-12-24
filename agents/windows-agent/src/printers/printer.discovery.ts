
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";

const execFileAsync = promisify(execFile);

export type PrinterStatus = "ONLINE" | "OFFLINE" | "ERROR";

export interface DiscoveredPrinter {
  name: string;
  systemName: string;
  status: PrinterStatus;
  supportsColor: boolean;
  supportsDuplex: boolean;
  paperSizes: string[];
}


async function discoverMacPrinters(): Promise<DiscoveredPrinter[]> {
  const { stdout } = await execFileAsync("lpstat", ["-p"]);

  const printers: DiscoveredPrinter[] = [];

  for (const line of stdout.split(/\r?\n/)) {
    const match = line.match(
      /^printer\s+(.+?)\s+(?:is\s+)?(idle|printing|disabled|stopped)\b/i
    );

    if (!match) continue;

    const systemName = match[1].trim();
    const state = match[2].toLowerCase();

    let status: PrinterStatus = "OFFLINE";

    if (state === "idle" || state === "printing") {
      status = "ONLINE";
    } else if (state === "disabled" || state === "stopped") {
      status = "ERROR";
    }

    printers.push({
      name: systemName,
      systemName,
      status,
      supportsColor: false,
      supportsDuplex: false,
      paperSizes: ["A4"],
    });
  }

  return printers;
}

async function discoverWindowsPrinters(): Promise<DiscoveredPrinter[]> {
  const script = `
    Get-Printer |
    Select-Object Name, PrinterStatus, WorkOffline |
    ConvertTo-Json -Compress
  `;

  const { stdout } = await execFileAsync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", script]
  );

  if (!stdout.trim()) return [];

  const result: {
    Name: string;
    PrinterStatus: number;
    WorkOffline: boolean;
  }[] = [];

  const parsed = JSON.parse(stdout);

  const items = Array.isArray(parsed) ? parsed : [parsed];

  result.push(...items);

  return result.map((printer) => {
    let status: PrinterStatus = "ONLINE";

    if (printer.WorkOffline || printer.PrinterStatus === 7) {
      status = "OFFLINE";
    } else if (printer.PrinterStatus === 6) {
      status = "ERROR";
    }

    return {
      name: printer.Name,
      systemName: printer.Name,
      status,
      supportsColor: false,
      supportsDuplex: false,
      paperSizes: ["A4"],
    };
  });
}

export async function discoverPrinters(): Promise<DiscoveredPrinter[]> {
  console.log(`[Printer Discovery] Platform: ${os.platform()}`);

  if (os.platform() === "darwin") {
    return discoverMacPrinters();
  }

  if (os.platform() === "win32") {
    return discoverWindowsPrinters();
  }

  throw new Error(
    `Unsupported operating system: ${os.platform()}`
  );
}
