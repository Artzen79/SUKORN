"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { formatBaht } from "@/lib/utils";

type RiderOrder = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  address: { addressLine: string; district: string; province: string };
};

export default function RiderDeliveriesPage() {
  const [mine, setMine] = useState<RiderOrder[]>([]);
  const [claimable, setClaimable] = useState<RiderOrder[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/rider/orders")
      .then((res) => res.json())
      .then((data) => {
        setMine(data.mine ?? []);
        setClaimable(data.claimable ?? []);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (orderId: string, status: "DELIVERING" | "COMPLETED") => {
    setError("");
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "ทำรายการไม่สำเร็จ");
      return;
    }
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-3 text-xl font-bold">งานที่กำลังส่ง</h1>
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        {mine.length === 0 && <p className="text-gray-500">ไม่มีงานที่กำลังส่งอยู่</p>}
        <ul className="space-y-2">
          {mine.map((o) => (
            <li key={o.id} className="flex items-center justify-between rounded-md border border-gray-100 bg-white p-4">
              <div>
                <p className="font-medium">#{o.orderNumber}</p>
                <p className="text-sm text-gray-500">
                  {o.address.addressLine}, {o.address.district}, {o.address.province}
                </p>
                <p className="text-sm font-semibold text-brand">{formatBaht(o.totalAmount)}</p>
              </div>
              <Button onClick={() => act(o.id, "COMPLETED")}>ส่งสำเร็จ</Button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">งานที่รับได้</h2>
        {claimable.length === 0 && <p className="text-gray-500">ยังไม่มีงานรอรับ</p>}
        <ul className="space-y-2">
          {claimable.map((o) => (
            <li key={o.id} className="flex items-center justify-between rounded-md border border-gray-100 bg-white p-4">
              <div>
                <p className="font-medium">#{o.orderNumber}</p>
                <p className="text-sm text-gray-500">
                  {o.address.addressLine}, {o.address.district}, {o.address.province}
                </p>
                <p className="text-sm font-semibold text-brand">{formatBaht(o.totalAmount)}</p>
              </div>
              <Button variant="outline" onClick={() => act(o.id, "DELIVERING")}>
                รับงาน
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
