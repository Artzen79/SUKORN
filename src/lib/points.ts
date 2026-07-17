export const POINTS_EARN_PER_BAHT = 100; // 1 point per 100 baht spent
export const POINT_VALUE_BAHT = 1; // 1 point = 1 baht discount

export function calcPointsEarned(netAmount: number): number {
  return Math.floor(netAmount / POINTS_EARN_PER_BAHT);
}

export function calcPointsDiscount(points: number): number {
  return points * POINT_VALUE_BAHT;
}

export function maxRedeemablePoints(userPoints: number, subtotal: number): number {
  const affordable = Math.floor(subtotal / POINT_VALUE_BAHT);
  return Math.max(0, Math.min(userPoints, affordable));
}
