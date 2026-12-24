
import { createHash, randomUUID } from "node:crypto";
import {
  mkdir,
  writeFile,
  unlink,
} from "node:fs/promises";
import path from "node:path";

import { prisma } from "../../lib/prisma.js";

const STORAGE_DIR = path.resolve(
  process.cwd(),
  "storage",
  "uploads"
);

const ALLOWED_TYPES = {
  "application/pdf": {
    extension: ".pdf",
    signature: (buffer: Buffer) =>
      buffer.subarray(0, 5).toString() === "%PDF-",
  },
  "image/jpeg": {
    extension: ".jpg",
    signature: (buffer: Buffer) =>
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  "image/png": {
    extension: ".png",
    signature: (buffer: Buffer) =>
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      ),
  },
} as const;

export async function saveUploadedFile(
    // file: Express.Multer.File,  
file: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },  
  orderId?: string
) {
  const fileType =
    ALLOWED_TYPES[file.mimetype as keyof typeof ALLOWED_TYPES];

  if (!fileType?.signature(file.buffer)) {
    throw new Error("Unsupported or invalid file content");
  }

  if (orderId) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true },
    });

    if (!order) {
      throw new Error("Order not found");
    }
  }

  await mkdir(STORAGE_DIR, { recursive: true });

  const storageKey = `${randomUUID()}${fileType.extension}`;
  const filePath = path.join(STORAGE_DIR, storageKey);

  const sha256 = createHash("sha256")
    .update(file.buffer)
    .digest("hex");

  await writeFile(filePath, file.buffer, { flag: "wx" });

  try {
    const uploadedFile = await prisma.uploadedFile.create({
      data: {
        orderId,
        originalName: path
          .basename(file.originalname)
          .replace(/[\x00-\x1f\x7f]/g, "")
          .slice(0, 255),
        mimeType: file.mimetype,
        sizeBytes: BigInt(file.size),
        storageKey,
        sha256,
        status: "READY",
      },
      select: {
        id: true,
        orderId: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        sha256: true,
        status: true,
        createdAt: true,
      },
    });

    return {
      ...uploadedFile,
      sizeBytes: uploadedFile.sizeBytes.toString(),
    };
  } catch (error) {
    await unlink(filePath).catch(() => undefined);
    throw error;
  }
}
export async function getDownloadedFile(fileId: string) {
  const file = await prisma.uploadedFile.findUnique({
    where: { id: fileId },
    select: {
      id: true,
      orderId: true,
      originalName: true,
      mimeType: true,
      sizeBytes: true,
      storageKey: true,
      sha256: true,
      status: true,
      createdAt: true,
    },
  });

  if (!file) {
    throw new Error("File not found");
  }

  return {
    ...file,
    sizeBytes: file.sizeBytes.toString(),
  };
}


export function getStoragePath(storageKey: string): string {
  if (!/^[a-f0-9-]+\.(pdf|jpg|png)$/i.test(storageKey)) {
    throw new Error("Invalid storage key");
  }

  return path.join(STORAGE_DIR, storageKey);
}
