
import { prisma } from "../../lib/prisma.js";
import type { PrinterStatus } from "../../../generated/prisma/client.js";

const printerSelect = {
  id: true,
  shopId: true,
  agentId: true,
  name: true,
  systemName: true,
  status: true,
  supportsColor: true,
  supportsDuplex: true,
  paperSizes: true,
  createdAt: true,
  updatedAt: true,
};

export async function registerPrinter(
  agent: { id: string; shopId: string },
  data: {
    name: string;
    systemName: string;
    status?: PrinterStatus;
    supportsColor: boolean;
    supportsDuplex: boolean;
    paperSizes: string[];
  }
) {
  const status = data.status ?? "ONLINE";

  const { status: _status, ...printerData } = data;

  return prisma.printer.upsert({
    where: {
      shopId_systemName: {
        shopId: agent.shopId,
        systemName: data.systemName,
      },
    },
    create: {
      ...printerData,
      shopId: agent.shopId,
      agentId: agent.id,
      status,
    },
    update: {
      ...printerData,
      agentId: agent.id,
      status,
    },
    select: printerSelect,
  });
}

export async function getAgentPrinters(agentId: string) {
  return prisma.printer.findMany({
    where: { agentId },
    select: printerSelect,
    orderBy: { createdAt: "desc" },
  });
}

export async function updatePrinterStatus(
  printerId: string,
  agentId: string,
  status: PrinterStatus
) {
  const result = await prisma.printer.updateMany({
    where: {
      id: printerId,
      agentId,
    },
    data: { status },
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.printer.findUnique({
    where: { id: printerId },
    select: printerSelect,
  });
}
