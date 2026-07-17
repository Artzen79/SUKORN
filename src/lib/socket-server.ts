import type { Server } from "socket.io";

let io: Server | null = null;

export function setIO(instance: Server) {
  io = instance;
}

export function emitOrderStatus(orderId: string, payload: { status: string; changedAt: string }) {
  io?.to(`order:${orderId}`).emit("status-changed", payload);
}
