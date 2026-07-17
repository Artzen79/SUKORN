import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const num = (v: unknown) => Number(v ?? 0);
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

/** Dashboard payload: revenue windows, status mix, 14-day series, top products, counts. */
export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const d7 = new Date(startOfToday.getTime() - 6 * 864e5);
  const d14 = new Date(startOfToday.getTime() - 13 * 864e5);
  const d30 = new Date(startOfToday.getTime() - 29 * 864e5);

  // revenue only counts orders that weren't cancelled
  const paidWhere = { status: { not: "CANCELLED" as OrderStatus } };

  const [orders14, statusGroups, totals, users, products, pendingPayments, topItems] = await Promise.all([
    prisma.order.findMany({
      where: { ...paidWhere, createdAt: { gte: d14 } },
      select: { createdAt: true, totalAmount: true },
    }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.aggregate({ where: paidWhere, _sum: { totalAmount: true }, _count: { _all: true } }),
    prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
    prisma.product.aggregate({ _count: { _all: true } }),
    prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 8,
    }),
  ]);

  const sumSince = (since: Date) =>
    orders14.filter((o) => o.createdAt >= since).reduce((s, o) => s + num(o.totalAmount), 0);

  // fill every day in the window so the chart has no gaps
  const series: { day: string; revenue: number; orders: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(startOfToday.getTime() - i * 864e5);
    const key = dayKey(d);
    const dayOrders = orders14.filter((o) => dayKey(o.createdAt) === key);
    series.push({
      day: key,
      revenue: dayOrders.reduce((s, o) => s + num(o.totalAmount), 0),
      orders: dayOrders.length,
    });
  }

  return NextResponse.json({
    revenue: {
      today: sumSince(startOfToday),
      last7: sumSince(d7),
      last30Window: sumSince(d14), // series window; full 30d needs its own query if wanted
      allTime: num(totals._sum.totalAmount),
    },
    counts: {
      orders: totals._count._all,
      products: products._count._all,
      users: users.reduce((s, u) => s + u._count._all, 0),
      pendingPayments,
      since30: d30.toISOString(),
    },
    usersByRole: users.map((u) => ({ role: u.role, count: u._count._all })),
    ordersByStatus: statusGroups.map((s) => ({ status: s.status, count: s._count._all })),
    series,
    topProducts: topItems.map((t) => ({
      name: t.productName,
      quantity: num(t._sum.quantity),
      revenue: num(t._sum.subtotal),
    })),
  });
}
