import generatePayload from "promptpay-qr";

export function promptPayPayload(amount: number): string {
  const id = process.env.PROMPTPAY_ID;
  if (!id) throw new Error("PROMPTPAY_ID not configured");
  return generatePayload(id, { amount });
}
