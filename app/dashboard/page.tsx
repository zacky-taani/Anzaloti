"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowRight, Package, ShoppingBag, Store } from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";
import { getRoleRedirectUrl } from "@/lib/rbac";
import { UserRole } from "@/types";

type CustomerOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  items?: Array<{ id: string }>;
};

const money = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CustomerDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const lang = useLanguageStore((state) => state.lang);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/dashboard");
      return;
    }

    const role = session?.user?.role as UserRole | undefined;
    if (role && role !== UserRole.Customer) {
      router.replace(getRoleRedirectUrl(role));
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch("/api/orders", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || "Unable to load your orders.");
        }
        if (!cancelled) setOrders(Array.isArray(result.orders) ? result.orders : []);
      })
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Unable to load your orders.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router, session?.user?.role, status]);

  const openOrders = orders.filter((order) => !["Completed", "Cancelled", "Expired"].includes(order.status)).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-[#03045E]">
          {lang === "so" ? "Akoonka Macmiilka" : "Customer account"}
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight text-[#171717] dark:text-white sm:text-3xl">
          {lang === "so" ? "Dulmarkaaga" : "Your dashboard"}
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          {session?.user?.name
            ? lang === "so"
              ? `Soo dhawoow, ${session.user.name}.`
              : `Welcome back, ${session.user.name}.`
            : lang === "so"
              ? "La soco dalabaadkaaga iyo xisaabaadkaaga."
              : "Track your orders and account activity."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#CCCBD0] bg-white p-5 dark:border-[#3D3D3D] dark:bg-[#242424]">
          <p className="text-xs font-bold text-[#6B7280]">{lang === "so" ? "Dalabaadka" : "Orders"}</p>
          <p className="mt-2 text-2xl font-black text-[#171717] dark:text-white">{loading ? "—" : orders.length}</p>
        </div>
        <div className="rounded-2xl border border-[#CCCBD0] bg-white p-5 dark:border-[#3D3D3D] dark:bg-[#242424]">
          <p className="text-xs font-bold text-[#6B7280]">{lang === "so" ? "Weli furan" : "Still open"}</p>
          <p className="mt-2 text-2xl font-black text-[#171717] dark:text-white">{loading ? "—" : openOrders}</p>
        </div>
        <div className="rounded-2xl border border-[#CCCBD0] bg-white p-5 dark:border-[#3D3D3D] dark:bg-[#242424]">
          <p className="text-xs font-bold text-[#6B7280]">{lang === "so" ? "Wadarta" : "Order total"}</p>
          <p className="mt-2 text-2xl font-black text-[#03045E]">
            {loading ? "—" : money(orders.reduce((sum, order) => sum + (order.total || 0), 0))}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/search" className="inline-flex items-center gap-2 rounded-xl bg-[#03045E] px-4 py-2.5 text-sm font-bold text-white">
          <Store className="h-4 w-4" />
          {lang === "so" ? "Sii wad iibsiga" : "Continue shopping"}
        </Link>
        <Link href="/cart" className="inline-flex items-center gap-2 rounded-xl border border-[#CCCBD0] bg-white px-4 py-2.5 text-sm font-bold text-[#171717] dark:border-[#3D3D3D] dark:bg-[#242424] dark:text-white">
          <ShoppingBag className="h-4 w-4" />
          {lang === "so" ? "Gaadhiga" : "Cart"}
        </Link>
        <Link href="/order-tracking" className="inline-flex items-center gap-2 rounded-xl border border-[#CCCBD0] bg-white px-4 py-2.5 text-sm font-bold text-[#171717] dark:border-[#3D3D3D] dark:bg-[#242424] dark:text-white">
          <Package className="h-4 w-4" />
          {lang === "so" ? "La soco dalabka" : "Track an order"}
        </Link>
        <Link href="/wishlist" className="inline-flex items-center gap-2 rounded-xl border border-[#CCCBD0] bg-white px-4 py-2.5 text-sm font-bold text-[#171717] dark:border-[#3D3D3D] dark:bg-[#242424] dark:text-white">
          {lang === "so" ? "Liiska la doortay" : "Wishlist"}
        </Link>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#CCCBD0] bg-white dark:border-[#3D3D3D] dark:bg-[#242424]">
        <div className="flex items-center justify-between border-b border-[#CCCBD0] px-5 py-4 dark:border-[#3D3D3D]">
          <h2 className="text-sm font-black text-[#171717] dark:text-white">
            {lang === "so" ? "Dalabaadkii ugu dambeeyay" : "Recent orders"}
          </h2>
        </div>

        {loading ? (
          <p className="px-5 py-10 text-sm text-[#6B7280]">{lang === "so" ? "Waa la soo rarayaa..." : "Loading your orders..."}</p>
        ) : error ? (
          <div className="px-5 py-10">
            <p className="text-sm font-bold text-[#FF4747]">{error}</p>
            <p className="mt-2 text-sm text-[#6B7280]">
              {lang === "so"
                ? "Dalabaadkaaga lama soo shubi karin. Isku day mar kale."
                : "Your orders could not be loaded. Try again."}
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="px-5 py-10">
            <p className="text-sm font-bold text-[#171717] dark:text-white">
              {lang === "so" ? "Weli dalab ma jiro" : "No orders yet"}
            </p>
            <p className="mt-2 text-sm text-[#6B7280]">
              {lang === "so"
                ? "Marka aad wax iibsato, dalabaadkaagu halkan ayay ka muuqan doonaan."
                : "When you place an order, it will appear here."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#CCCBD0] dark:divide-[#3D3D3D]">
            {orders.slice(0, 8).map((order) => (
              <li key={order.id}>
                <Link href={`/orders/${order.id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#F4F5F7] dark:hover:bg-[#1E1E1E]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#171717] dark:text-white">{order.orderNumber}</p>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      {order.status} · {order.paymentStatus} · {order.items?.length || 0}{" "}
                      {lang === "so" ? "alaab" : "items"} · {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-[#03045E]">{money(order.total || 0)}</span>
                    <ArrowRight className="h-4 w-4 text-[#6B7280]" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
