"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CreditCard,
  DollarSign,
  RefreshCw,
  ShieldAlert,
  Store,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";

interface DashboardData {
  metrics: {
    totalOrders: number;
    gmv: number;
    totalCommissions: number;
    activeVendors: number;
    pendingShops: number;
    activeCouriers: number;
    pendingPayments: number;
    activeDisputes: number;
  };
  daily: Array<{ date: string; revenue: number; orders: number }>;
  topCategories: Array<{ name: string; revenue: number }>;
  activity: Array<{ id: string; type: string; message: string; createdAt: string }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string | null;
    shopName: string;
    total: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }>;
}

const money = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartView, setChartView] = useState<"daily" | "weekly">("daily");

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/dashboard", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to load dashboard data.");
      }
      setData(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboard();
  }, []);

  const metrics = data?.metrics;
  const weeklyData = useMemo(() => {
    const buckets = new Map<string, { date: string; revenue: number; orders: number }>();
    for (const day of data?.daily || []) {
      const weekStart = new Date(`${day.date}T00:00:00`);
      weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
      const key = weekStart.toISOString().slice(0, 10);
      const bucket = buckets.get(key) || { date: key, revenue: 0, orders: 0 };
      bucket.revenue += day.revenue;
      bucket.orders += day.orders;
      buckets.set(key, bucket);
    }
    return [...buckets.values()];
  }, [data]);
  const chartData = chartView === "daily" ? data?.daily || [] : weeklyData;
  const maxRevenue = Math.max(1, ...chartData.map((day) => day.revenue));
  const maxOrders = Math.max(1, ...chartData.map((day) => day.orders));

  return (
    <div className="space-y-8 p-4 font-sans text-[#171717] sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">System Administration</h1>
          <p className="mt-1 text-xs text-[#6B7280] sm:text-sm">
            Live platform performance, governance queues, and operational activity
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/payments"
            className="flex items-center gap-2 rounded-xl bg-[#2F4EFF] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#2F4EFF]/20 transition hover:bg-[#253ecb]"
          >
            <CreditCard className="h-4 w-4" />
            Verify Payments ({metrics?.pendingPayments ?? "—"})
          </Link>
          <Link
            href="/shops"
            className="flex items-center gap-2 rounded-xl border border-[#CCCBD0] bg-white px-4 py-2.5 text-xs font-bold text-[#171717] transition hover:bg-gray-50"
          >
            <Store className="h-4 w-4 text-[#2F4EFF]" />
            KYC Queue ({metrics?.pendingShops ?? "—"})
          </Link>
          <button
            type="button"
            onClick={() => void fetchDashboard()}
            disabled={loading}
            aria-label="Refresh dashboard"
            className="rounded-xl border border-[#CCCBD0] bg-white p-2.5 text-[#6B7280] transition hover:text-[#2F4EFF] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#FF4747]" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Dashboard data could not be loaded</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <MetricCard label="Total Orders" value={metrics?.totalOrders} icon={<TrendingUp />} />
        <MetricCard label="Confirmed GMV" value={metrics ? money(metrics.gmv) : undefined} icon={<DollarSign />} />
        <MetricCard label="Active Vendors" value={metrics?.activeVendors} icon={<Store />} />
        <MetricCard label="Active Couriers" value={metrics?.activeCouriers} icon={<Truck />} />
        <MetricCard label="Platform Commissions" value={metrics ? money(metrics.totalCommissions) : undefined} icon={<DollarSign />} />
        <MetricCard label="Pending Payments" value={metrics?.pendingPayments} icon={<CreditCard />} />
        <MetricCard label="Open Disputes" value={metrics?.activeDisputes} icon={<ShieldAlert />} />
        <MetricCard label="Pending Shop Applications" value={metrics?.pendingShops} icon={<Users />} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-3xl border border-[#CCCBD0]/70 bg-white p-5 shadow-sm sm:p-7 xl:col-span-2">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-lg font-black">{chartView === "daily" ? "Daily Performance" : "Weekly Performance"}</h2>
              <p className="mt-1 text-xs text-[#6B7280]">Confirmed revenue and order volume</p>
            </div>
            <div className="flex rounded-lg border border-[#CCCBD0] p-1" aria-label="Chart period">
              {(["daily", "weekly"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setChartView(period)}
                  aria-pressed={chartView === period}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold capitalize ${
                    chartView === period ? "bg-[#EFF4FF] text-[#2F4EFF]" : "text-[#6B7280]"
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          {loading && !data ? (
            <LoadingState />
          ) : chartData.length ? (
            <>
              <div className="flex h-48 items-end gap-1 border-b border-l border-[#CCCBD0] px-2">
                {chartData.map((day) => (
                  <div key={day.date} className="group flex h-full flex-1 items-end gap-px">
                    <div
                      className="w-1/2 rounded-t-sm bg-[#2F4EFF]/75 transition group-hover:bg-[#2F4EFF]"
                      style={{ height: `${day.revenue > 0 ? Math.max(4, (day.revenue / maxRevenue) * 100) : 0}%` }}
                      title={`${day.date}: ${money(day.revenue)} confirmed revenue`}
                    />
                    <div
                      className="w-1/2 rounded-t-sm bg-[#34BF87]/75 transition group-hover:bg-[#34BF87]"
                      style={{ height: `${day.orders > 0 ? Math.max(4, (day.orders / maxOrders) * 100) : 0}%` }}
                      title={`${day.date}: ${day.orders} orders`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-4 text-[10px] font-semibold text-[#6B7280]">
                <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-[#2F4EFF]" />Revenue</span>
                <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-[#34BF87]" />Orders</span>
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-[#6B7280]">
                <span>{chartData[0]?.date}</span>
                <span>{chartData[Math.floor(chartData.length / 2)]?.date}</span>
                <span>{chartData[chartData.length - 1]?.date}</span>
              </div>
            </>
          ) : (
            <EmptyState message="No order activity in this period." />
          )}
        </section>

        <section className="rounded-3xl border border-[#CCCBD0]/70 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-black">Top Categories</h2>
          <p className="mb-5 mt-1 text-xs text-[#6B7280]">Confirmed product sales in the last 30 days</p>
          {loading && !data ? (
            <LoadingState />
          ) : data?.topCategories.length ? (
            <ul className="space-y-4">
              {data.topCategories.map((category) => (
                <li key={category.name} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-semibold">{category.name}</span>
                  <span className="shrink-0 font-bold text-[#2F4EFF]">{money(category.revenue)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No confirmed category sales yet." />
          )}
        </section>
      </div>

      <section className="rounded-3xl border border-[#CCCBD0]/70 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-lg font-black">Recent Activity</h2>
        <p className="mb-5 mt-1 text-xs text-[#6B7280]">New applications, payment reviews, and open disputes</p>
        {loading && !data ? (
          <LoadingState />
        ) : data?.activity.length ? (
          <ul className="divide-y divide-[#CCCBD0]/50">
            {data.activity.map((item) => (
              <li key={item.id} className="flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row sm:items-center">
                <span className="font-medium">{item.message}</span>
                <time className="text-xs text-[#6B7280]" dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message="No pending administrative activity." />
        )}
      </section>

      <section className="rounded-3xl border border-[#CCCBD0]/70 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-4">
          <h2 className="text-lg font-black">Recent Customer Orders</h2>
          <p className="mt-1 text-xs text-[#6B7280]">Orders placed across the marketplace</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#CCCBD0]/60 bg-[#F4F5F7] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Shop</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/70">
                  <td className="p-3 font-mono font-bold">{order.orderNumber}</td>
                  <td className="p-3">{order.customerName || "Customer"}</td>
                  <td className="p-3 text-[#6B7280]">{order.shopName}</td>
                  <td className="p-3 font-bold text-[#2F4EFF]">{money(order.total)}</td>
                  <td className="p-3">{order.status}</td>
                  <td className="p-3">{order.paymentStatus}</td>
                  <td className="p-3 text-[#6B7280]">{new Date(order.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !error && !data?.recentOrders.length && <EmptyState message="No orders have been placed yet." />}
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value, icon }: { label: string; value?: string | number; icon: React.ReactNode }) {
  return (
    <div className="flex min-h-32 flex-col justify-between rounded-3xl border border-[#CCCBD0]/70 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#6B7280]">{label}</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2F4EFF] [&>svg]:h-4 [&>svg]:w-4">
          {icon}
        </span>
      </div>
      <div className="mt-3 text-2xl font-black text-[#171717]">
        {value === undefined ? "—" : value}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-24 items-center justify-center text-[#6B7280]" role="status">
      <RefreshCw className="h-5 w-5 animate-spin" />
      <span className="sr-only">Loading dashboard data</span>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return <p className="py-6 text-center text-sm text-[#6B7280]">{message}</p>;
}
