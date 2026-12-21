"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string | null;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
};

const money = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/orders", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Unable to load orders.");
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load orders."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-[#171717] dark:text-white">Orders</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Every marketplace order, with payment and fulfillment status.</p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#CCCBD0] bg-white dark:border-[#3D3D3D] dark:bg-[#242424]">
        {loading ? (
          <p className="px-5 py-10 text-sm text-[#6B7280]">Loading orders...</p>
        ) : error ? (
          <p className="px-5 py-10 text-sm font-bold text-[#FF4747]">{error}</p>
        ) : orders.length === 0 ? (
          <p className="px-5 py-10 text-sm text-[#6B7280]">No orders have been placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F5F7] text-xs uppercase tracking-wide text-[#6B7280] dark:bg-black">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-[#CCCBD0] dark:border-[#242424]">
                    <td className="px-4 py-3 font-bold text-[#171717] dark:text-white">{order.orderNumber}</td>
                    <td className="px-4 py-3 text-[#6B7280]">{order.customerName || "Customer"}</td>
                    <td className="px-4 py-3">{order.status}</td>
                    <td className="px-4 py-3">{order.paymentStatus}</td>
                    <td className="px-4 py-3 font-bold">{money(order.total || 0)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/orders/${order.id}`} className="text-xs font-bold text-[#03045E] hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
