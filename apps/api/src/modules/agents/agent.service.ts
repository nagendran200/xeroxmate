
import { randomBytes, createHash } from "node:crypto";
import { prisma } from "../../lib/prisma.js";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

const safeAgentSelect = {
  id: true,
  shopId: true,
  name: true,
  status: true,
  lastSeenAt: true,
  createdAt: true,
  updatedAt: true,
};

export async function createAgent(
  shopId: string,
  name: string
) {
  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { id: true, isActive: true },
  });

  if (!shop || !shop.isActive) {
    return null;
  }

  // Generate a cryptographically secure agent token.
  const token = randomBytes(32).toString("hex");

  const agent = await prisma.printAgent.create({
    data: {
      name,
      tokenHash: hashToken(token),
      shop: {
        connect: { id: shopId },
      },
    },
    select: safeAgentSelect,
  });

  // Return the raw token only once.
  return { agent, token };
}

export async function getAgentsByShop(shopId: string) {
  return prisma.printAgent.findMany({
    where: { shopId },
    select: safeAgentSelect,
    orderBy: { createdAt: "desc" },
  });
}

export async function getAgentById(id: string) {
  return prisma.printAgent.findUnique({
    where: { id },
    select: safeAgentSelect,
  });
}

export async function authenticateAgent(token: string) {
  const tokenHash = hashToken(token);

  return prisma.printAgent.findUnique({
    where: { tokenHash },
    select: safeAgentSelect,
  });
}

export async function updateAgentHeartbeat(id: string) {
  return prisma.printAgent.update({
    where: { id },
    data: {
      status: "ONLINE",
      lastSeenAt: new Date(),
    },
    select: safeAgentSelect,
  });
}
