
import { discoverPrinters } from "./printer.discovery.js";

async function main() {
  try {
    const printers = await discoverPrinters();

    console.log("\n========== DISCOVERED PRINTERS ==========\n");

    for (const printer of printers) {
      console.log({
        name: printer.name,
        systemName: printer.systemName,
        status: printer.status,
      });
    }

    console.log("\nTotal printers:", printers.length);
  } catch (error) {
    console.error("[Printer Discovery] Failed:", error);
    process.exitCode = 1;
  }
}

void main();
