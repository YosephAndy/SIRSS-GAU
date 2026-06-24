import 'server-only';

import { prisma } from '@/lib/prisma';
import type { Announcement } from '../types/announcement';

export async function getActiveAnnouncements(): Promise<Announcement[]> {
  const now = new Date();

  const records = await prisma.announcement.findMany({
    where: {
      isActive: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: { createdAt: 'desc' },
  });

  return records.map((record) => ({
    id: record.id,
    title: record.title,
    content: record.content,
    priority: record.priority,
    isActive: record.isActive,
    createdAt: record.createdAt.toISOString(),
    expiresAt: record.expiresAt ? record.expiresAt.toISOString() : null,
  }));
}
