import {prisma} from "../../lib/prisma.js";

export async function createShop(data: {
  name: string;
  slug?: string;
  address?: string;
  phone?: string;
}) {
  const slug = data.slug ??
    data.name.toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  return prisma.shop.create({
    data: {
      ...data,
      slug,
    },
  });
}

export async function getShops() {
  return prisma.shop.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getShopById(id: string) {
  return prisma.shop.findUnique({
    where: { id },
  });
}

export async function getShopBySlug(slug: string) {
  return prisma.shop.findUnique({
    where: { slug },
  });
}

export async function updateShop(
  id: string,
  data: {
    name?: string;
    slug?: string;
    address?: string | null;
    phone?: string | null;
  }
) {
  return prisma.shop.update({
    where: { id },
    data,
  });
}

export async function updateShopStatus(
  id: string,
  isActive: boolean
) {
  return prisma.shop.update({
    where: { id },
    data: { isActive },
  });
}
