"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type OrderDetail = {
  id: string;
  orderNumber: string;
  customerName: string | null;
  contactPhone: string | null;
  shippingAddress: string | null;
  status: string;
  paymentStatus: string;
  deliveryMethod: string;
  total: number;
  createdAt: string;
  items?: Array<{ id: string; productName?: string; quantity: number; unitPrice: number }>;
};

const money = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminOrderDetailPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    fetch(`/api/orders/${id}`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Unable to load this order.");
        setOrder(data.order);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load this order."));
  }, [id]);

  return (
    <div className="space-y-5">
      <Link href="/admin/orders" className="text-sm font-bold text-[#03045E] hover:underline">
        Back to orders
      </Link>
      {error ? (
        <p className="text-sm font-bold text-[#FF4747]">{error}</p>
      ) : !order ? (
        <p className="text-sm text-[#6B7280]">Loading order...</p>
      ) : (
        <section className="rounded-2xl border border-[#CCCBD0] bg-white p-6 dark:border-[#3D3D3D] dark:bg-[#242424]">
          <h1 className="text-2xl font-black text-[#171717] dark:text-white">{order.orderNumber}</h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            {order.customerName || "Customer"} · {order.contactPhone || "No phone"} · {new Date(order.createdAt).toLocaleString()}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <p className="text-sm"><span className="font-bold">Status:</span> {order.status}</p>
            <p className="text-sm"><span className="font-bold">Payment:</span> {order.paymentStatus}</p>
            <p className="text-sm"><span className="font-bold">Delivery:</span> {order.deliveryMethod}</p>
          </div>
          <p className="mt-4 text-sm text-[#6B7280]">{order.shippingAddress || "No delivery address"}</p>
          <ul className="mt-5 divide-y divide-[#CCCBD0] dark:divide-[#242424]">
            {(order.items || []).map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                <span>{item.productName || "Item"} × {item.quantity}</span>
                <span className="font-bold">{money(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-right text-lg font-black text-[#03045E]">{money(order.total || 0)}</p>
        </section>
      )}
    </div>
  );
}
