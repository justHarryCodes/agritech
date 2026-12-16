import "server-only";
import { db } from "./db";

/** Average rating and count per user id. */
export async function ratingsFor(userIds: string[]) {
  if (userIds.length === 0) return new Map<string, { avg: number; count: number }>();
  const rows = await db.review.groupBy({
    by: ["subjectId"],
    where: { subjectId: { in: [...new Set(userIds)] } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  return new Map(rows.map((r) => [r.subjectId, { avg: r._avg.rating ?? 0, count: r._count._all }]));
}

export async function completedTrades(userId: string) {
  return db.order.count({ where: { OR: [{ sellerId: userId }, { buyerId: userId }], status: "COMPLETED" } });
}
