"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CreditCard,
  DollarSign,
  Download,
  Filter,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Store,
  ChartNoAxesCombined,
  Truck,
  Users,
  CheckSquare,
  Square,
  Eye,
  ArrowUpRight,
} from "lucide-react";
import { useLanguageStore } from "@/lib/i18n";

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
  const lang = useLanguageStore((state) => state.lang);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartView, setChartView] = useState<"daily" | "weekly">("daily");

  // Table interactive state
  const [orderSearch, setOrderSearch] = useState("");
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "earnings" | "promotions">("orders");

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

  // Filtered orders for table
  const filteredOrders = useMemo(() => {
    if (!data?.recentOrders) return [];
    if (!orderSearch.trim()) return data.recentOrders;
    const q = orderSearch.toLowerCase();
    return data.recentOrders.filter(
      (ord) =>
        ord.orderNumber.toLowerCase().includes(q) ||
        (ord.customerName && ord.customerName.toLowerCase().includes(q)) ||
        ord.shopName.toLowerCase().includes(q) ||
        ord.status.toLowerCase().includes(q)
    );
  }, [data?.recentOrders, orderSearch]);

  const toggleSelectAll = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filteredOrders.map((o) => o.id)));
    }
  };

  const toggleSelectOrder = (id: string) => {
    const next = new Set(selectedOrders);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedOrders(next);
  };

  const exportCsv = () => {
    if (!filteredOrders.length) return;
    const headers = "Order ID,Customer,Shop,Total,Status,Payment Status,Date\n";
    const rows = filteredOrders
      .map(
        (o) =>
          `"${o.orderNumber}","${o.customerName || "Customer"}","${o.shopName}",${o.total},"${o.status}","${o.paymentStatus}","${o.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `anzaloti-orders-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 font-sans text-[#171717] dark:text-[#CCCBD0]">
      {/* 1. TOP HEADER & FILTER BAR matching anzaloti-full-sidebar-dashboard.jpg */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#171717] dark:text-white">
              {lang === "en" ? "Dashboard" : "Dulmar Guud"}
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF] border border-[#03045E]/20">
              {lang === "en" ? "Live Operations" : "Howlgalka Tooska ah"}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#6B7280] dark:text-[#6B7280]">
            {lang === "en"
              ? "Overview of marketplace transactions, dispatch performance, and merchant activity"
              : "Dulmar guud ee macaamilada suuqa, xawaaraha gaarsiinta, iyo howsha ganacsatada"}
          </p>
        </div>

        {/* Tab Controls & Primary Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filter Pills */}
          <div className="flex items-center p-1 bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#242424] rounded-xl text-xs font-bold shadow-xs">
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === "orders"
                  ? "bg-[#03045E] text-white shadow-xs"
                  : "text-[#6B7280] dark:text-[#6B7280] hover:text-[#171717] dark:hover:text-white"
              }`}
            >
              {lang === "en" ? "All Orders" : "Dhammaan Dalabaadka"}
            </button>
            <button
              onClick={() => setActiveTab("products")}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === "products"
                  ? "bg-[#03045E] text-white shadow-xs"
                  : "text-[#6B7280] dark:text-[#6B7280] hover:text-[#171717] dark:hover:text-white"
              }`}
            >
              {lang === "en" ? "All Products" : "Dhammaan Alaabta"}
            </button>
            <button
              onClick={() => setActiveTab("earnings")}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === "earnings"
                  ? "bg-[#03045E] text-white shadow-xs"
                  : "text-[#6B7280] dark:text-[#6B7280] hover:text-[#171717] dark:hover:text-white"
              }`}
            >
              {lang === "en" ? "Earnings" : "Dakhliga"}
            </button>
            <button
              onClick={() => setActiveTab("promotions")}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === "promotions"
                  ? "bg-[#03045E] text-white shadow-xs"
                  : "text-[#6B7280] dark:text-[#6B7280] hover:text-[#171717] dark:hover:text-white"
              }`}
            >
              {lang === "en" ? "Promotion" : "Xayeysiinta"}
            </button>
          </div>

          {/* Action Buttons */}
          <button
            type="button"
            onClick={exportCsv}
            disabled={!filteredOrders.length}
            className="flex items-center gap-1.5 rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-[#242424] px-3.5 py-2 text-xs font-bold text-[#171717] dark:text-white shadow-xs hover:bg-[#F4F5F7] dark:hover:bg-[#242424] transition disabled:opacity-50"
          >
            <Download aria-hidden="true" className="h-[16px] w-[16px] text-[var(--text-muted)]" />
            <span>{lang === "en" ? "Export" : "Dhoofi"}</span>
          </button>

          <Link
            href="/admin/orders"
            className="flex items-center gap-1.5 rounded-xl bg-[#03045E] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#03045E]/20 hover:bg-[#020344] transition"
          >
            <Plus aria-hidden="true" className="h-[16px] w-[16px]" />
            <span>{lang === "en" ? "View orders" : "Eeg dalabaadka"}</span>
          </Link>

          <button
            type="button"
            onClick={() => void fetchDashboard()}
            disabled={loading}
            aria-label="Refresh dashboard"
            className="rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-[#242424] p-2 text-[#6B7280] dark:text-[#6B7280] hover:text-[#03045E] transition disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className={`h-[16px] w-[16px] ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div
          className="flex items-start gap-3 rounded-2xl border border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] dark:border-[#FF4747]/40 p-4 text-sm text-[#FF4747]"
          role="alert"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-[20px] w-[20px] shrink-0" />
          <div>
            <p className="font-bold">
              {lang === "en" ? "Dashboard data could not be loaded" : "Xogta dulmarka lama soo shubi karin"}
            </p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* 2. FOUR PRIMARY METRIC CARDS matching anzaloti-full-sidebar-dashboard.jpg */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <ReferenceKpiCard
          label={lang === "en" ? "Total Items trends" : "Dalabaadka Guud"}
          value={metrics ? metrics.totalOrders.toLocaleString() : "—"}
          badge={lang === "en" ? "Live" : "Toos"}
          trendText={lang === "en" ? "all recorded orders" : "dhammaan dalabaadka"}
          icon={<ChartNoAxesCombined aria-hidden="true" className="w-[20px] h-[20px]" />}
          accentColor="#03045E"
        />
        <ReferenceKpiCard
          label={lang === "en" ? "Total Amount" : "Wadarta Iibka (GMV)"}
          value={metrics ? money(metrics.gmv) : "—"}
          badge={lang === "en" ? "Live" : "Toos"}
          trendText={lang === "en" ? "confirmed sales" : "iibka la xaqiijiyay"}
          icon={<DollarSign aria-hidden="true" className="w-[20px] h-[20px]" />}
          accentColor="#34BF87"
        />
        <ReferenceKpiCard
          label={lang === "en" ? "Average rent Metrics" : "Komishanka Nidaamka"}
          value={metrics ? money(metrics.totalCommissions) : "—"}
          badge={lang === "en" ? "Live" : "Toos"}
          trendText={lang === "en" ? "commission balance" : "dakhliga nidaamka"}
          icon={<CreditCard aria-hidden="true" className="w-[20px] h-[20px]" />}
          accentColor="#FE974A"
        />
        <ReferenceKpiCard
          label={lang === "en" ? "Total Price Amount" : "Ganacsatada Shaqaynaysa"}
          value={metrics ? `${metrics.activeVendors} ${lang === "en" ? "Active" : "Furan"}` : "—"}
          badge={lang === "en" ? "Live" : "Toos"}
          trendText={lang === "en" ? "verified merchants" : "ganacsatada la hubiyay"}
          icon={<Store aria-hidden="true" className="w-[20px] h-[20px]" />}
          accentColor="#03045E"
        />
      </div>

      {/* 3. GOVERNANCE & QUEUES ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/admin/payments"
          className="p-4 rounded-2xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#242424] shadow-xs hover:border-[#03045E] transition flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] dark:text-[#6B7280] uppercase tracking-wider block">
              {lang === "en" ? "Payment Reviews" : "Dib U Eegista Bixinta"}
            </span>
            <span className="text-xl font-black text-[#171717] dark:text-white mt-1 block">
              {metrics?.pendingPayments ?? 0} {lang === "en" ? "Pending" : "La Sugayo"}
            </span>
          </div>
          <span className="w-9 h-9 rounded-xl bg-[#EFF4FF] dark:bg-[#03045E]/30 text-[#03045E] flex items-center justify-center">
            <CreditCard aria-hidden="true" className="w-[16px] h-[16px]" />
          </span>
        </Link>

        <Link
          href="/admin/shops"
          className="p-4 rounded-2xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#242424] shadow-xs hover:border-[#34BF87] transition flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] dark:text-[#6B7280] uppercase tracking-wider block">
              {lang === "en" ? "KYC Verification" : "Xaqiijinta KYC"}
            </span>
            <span className="text-xl font-black text-[#171717] dark:text-white mt-1 block">
              {metrics?.pendingShops ?? 0} {lang === "en" ? "In Queue" : "Saf ku jira"}
            </span>
          </div>
          <span className="w-9 h-9 rounded-xl bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] text-[#34BF87] flex items-center justify-center">
            <Store aria-hidden="true" className="w-[16px] h-[16px]" />
          </span>
        </Link>

        <Link
          href="/admin/disputes"
          className="p-4 rounded-2xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#242424] shadow-xs hover:border-[#FF4747] transition flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] dark:text-[#6B7280] uppercase tracking-wider block">
              {lang === "en" ? "Active Disputes" : "Dacwadaha Furan"}
            </span>
            <span className="text-xl font-black text-[#171717] dark:text-white mt-1 block">
              {metrics?.activeDisputes ?? 0} {lang === "en" ? "Cases" : "Kays"}
            </span>
          </div>
          <span className="w-9 h-9 rounded-xl bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] text-[#FF4747] flex items-center justify-center">
            <ShieldAlert aria-hidden="true" className="w-[16px] h-[16px]" />
          </span>
        </Link>

        <Link
          href="/admin/couriers"
          className="p-4 rounded-2xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#242424] shadow-xs hover:border-[#FE974A] transition flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold text-[#6B7280] dark:text-[#6B7280] uppercase tracking-wider block">
              {lang === "en" ? "Fleet & Couriers" : "Gaadiidka & Darawallada"}
            </span>
            <span className="text-xl font-black text-[#171717] dark:text-white mt-1 block">
              {metrics?.activeCouriers ?? 0} {lang === "en" ? "Online" : "Shaqaynaya"}
            </span>
          </div>
          <span className="w-9 h-9 rounded-xl bg-[rgba(254,151,74,0.12)] dark:bg-[#2A2219] text-[#FE974A] flex items-center justify-center">
            <Truck aria-hidden="true" className="w-[16px] h-[16px]" />
          </span>
        </Link>
      </div>

      {/* 4. PERFORMANCE CHARTS & TOP CATEGORIES */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-3xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-[#242424] p-5 sm:p-7 shadow-xs xl:col-span-2">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-lg font-black text-[#171717] dark:text-white">
                {chartView === "daily" ? "Daily Performance Trends" : "Weekly Performance Trends"}
              </h2>
              <p className="mt-1 text-xs text-[#6B7280] dark:text-[#6B7280]">Confirmed revenue and order frequency</p>
            </div>
            <div className="flex rounded-xl border border-[#CCCBD0] dark:border-[#242424] p-1 bg-[#F4F5F7] dark:bg-black" aria-label="Chart period">
              {(["daily", "weekly"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setChartView(period)}
                  aria-pressed={chartView === period}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                    chartView === period
                      ? "bg-white dark:bg-[#242424] text-[#03045E] dark:text-white shadow-xs"
                      : "text-[#6B7280] dark:text-[#6B7280]"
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
              <div className="flex h-52 items-end gap-1.5 border-b border-l border-[#CCCBD0] dark:border-[#242424] px-2">
                {chartData.map((day) => (
                  <div key={day.date} className="group flex h-full flex-1 items-end gap-0.5">
                    <div
                      className="w-1/2 rounded-t-md bg-[#03045E] transition group-hover:brightness-110"
                      style={{ height: `${day.revenue > 0 ? Math.max(6, (day.revenue / maxRevenue) * 100) : 0}%` }}
                      title={`${day.date}: ${money(day.revenue)} confirmed revenue`}
                    />
                    <div
                      className="w-1/2 rounded-t-md bg-[#34BF87] transition group-hover:brightness-110"
                      style={{ height: `${day.orders > 0 ? Math.max(6, (day.orders / maxOrders) * 100) : 0}%` }}
                      title={`${day.date}: ${day.orders} orders`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-6 text-xs font-semibold text-[#6B7280] dark:text-[#6B7280]">
                <span className="flex items-center gap-2">
                  <i className="h-3 w-3 rounded bg-[#03045E]" />
                  <span>Gross Revenue ($)</span>
                </span>
                <span className="flex items-center gap-2">
                  <i className="h-3 w-3 rounded bg-[#34BF87]" />
                  <span>Order Volume</span>
                </span>
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-[#6B7280] dark:text-[#6B7280]">
                <span>{chartData[0]?.date}</span>
                <span>{chartData[Math.floor(chartData.length / 2)]?.date}</span>
                <span>{chartData[chartData.length - 1]?.date}</span>
              </div>
            </>
          ) : (
            <EmptyState message="No order activity recorded in this period." />
          )}
        </section>

        {/* Top Categories */}
        <section className="rounded-3xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-[#242424] p-5 sm:p-7 shadow-xs">
          <h2 className="text-lg font-black text-[#171717] dark:text-white">Top Categories</h2>
          <p className="mb-5 mt-1 text-xs text-[#6B7280] dark:text-[#6B7280]">Sales breakdown by catalog category</p>
          {loading && !data ? (
            <LoadingState />
          ) : data?.topCategories.length ? (
            <ul className="space-y-4">
              {data.topCategories.map((category) => (
                <li
                  key={category.name}
                  className="flex items-center justify-between gap-3 text-sm p-2 rounded-xl hover:bg-[#F4F5F7] dark:hover:bg-[#242424] transition"
                >
                  <span className="truncate font-semibold text-[#171717] dark:text-white">{category.name}</span>
                  <span className="shrink-0 font-bold text-[#03045E]">{money(category.revenue)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No category sales recorded yet." />
          )}
        </section>
      </div>

      {/* 5. INTERACTIVE ORDERS TABLE matching anzaloti-full-sidebar-dashboard.jpg */}
      <section className="rounded-3xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-[#242424] p-5 sm:p-7 shadow-xs">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-[#171717] dark:text-white">
              {lang === "en" ? "Recent Customer Orders" : "Dalabaadka Macaamiisha ee Dhowaan"}
            </h2>
            <p className="mt-1 text-xs text-[#6B7280] dark:text-[#6B7280]">
              {lang === "en"
                ? "Interactive order management and status verification"
                : "Maamulka dalabaadka iyo xaqiijinta xaaladda"}
            </p>
          </div>

          {/* Table Search */}
          <div className="relative w-full sm:w-72">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] text-[var(--text-muted)]" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder={lang === "en" ? "Search order, customer, shop..." : "Raadi dalab, macmiil, dukaan..."}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#CCCBD0] dark:border-[#242424] bg-[#F4F5F7] dark:bg-black text-xs text-[#171717] dark:text-white focus:outline-none focus:border-[#03045E] transition"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#CCCBD0] dark:border-[#242424] bg-[#F4F5F7] dark:bg-black font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#6B7280]">
                <th className="p-3.5 w-10">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    aria-label="Select all orders"
                    className="flex items-center text-[#6B7280] hover:text-[#03045E]"
                  >
                    {filteredOrders.length > 0 && selectedOrders.size === filteredOrders.length ? (
                      <CheckSquare aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                    ) : (
                      <Square aria-hidden="true" className="w-[16px] h-[16px]" />
                    )}
                  </button>
                </th>
                <th className="p-3.5">{lang === "en" ? "Order ID" : "Lambarka"}</th>
                <th className="p-3.5">{lang === "en" ? "Customer" : "Macmiilka"}</th>
                <th className="p-3.5">{lang === "en" ? "Shop" : "Dukaanka"}</th>
                <th className="p-3.5">{lang === "en" ? "Total Amount" : "Wadarta"}</th>
                <th className="p-3.5">{lang === "en" ? "Payment" : "Lacagta"}</th>
                <th className="p-3.5">{lang === "en" ? "Fulfillment" : "Gaarsiinta"}</th>
                <th className="p-3.5">{lang === "en" ? "Date" : "Taariikhda"}</th>
                <th className="p-3.5 text-right">{lang === "en" ? "Action" : "Tallaabada"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CCCBD0] dark:divide-[#242424]">
              {filteredOrders.map((order) => {
                const isSelected = selectedOrders.has(order.id);
                return (
                  <tr
                    key={order.id}
                    className={`transition hover:bg-[#F4F5F7] dark:hover:bg-[#242424]/40 ${
                      isSelected ? "bg-[#EFF4FF]/60 dark:bg-[#03045E]/10" : ""
                    }`}
                  >
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSelectOrder(order.id)}
                        aria-label={`Select order ${order.orderNumber}`}
                        className="flex items-center text-[#6B7280] hover:text-[#03045E]"
                      >
                        {isSelected ? (
                          <CheckSquare aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
                        ) : (
                          <Square aria-hidden="true" className="w-[16px] h-[16px]" />
                        )}
                      </button>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-[#171717] dark:text-white">
                      {order.orderNumber}
                    </td>
                    <td className="p-3.5 font-medium text-[#171717] dark:text-white">
                      {order.customerName || "Customer"}
                    </td>
                    <td className="p-3.5 text-[#6B7280] dark:text-[#6B7280] font-medium">
                      {order.shopName}
                    </td>
                    <td className="p-3.5 font-bold text-[#03045E]">
                      {money(order.total)}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          order.paymentStatus === "PAID"
                            ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87] border border-[#34BF87]/30 dark:bg-[#152A20] dark:border-[#34BF87]/40"
                            : order.paymentStatus === "FAILED"
                            ? "bg-[rgba(255,71,71,0.12)] text-[#FF4747] border border-[#FF4747]/30 dark:bg-[rgba(255,71,71,0.12)] dark:border-[#FF4747]/40"
                            : "bg-[rgba(254,151,74,0.12)] text-[#FE974A] border border-[#FE974A]/30 dark:bg-[#2A2219] dark:border-[#FE974A]/40"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          order.status === "DELIVERED"
                            ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]"
                            : order.status === "SHIPPED"
                            ? "bg-[#EFF4FF] text-[#03045E]"
                            : "bg-[#F4F5F7] text-[#6B7280] dark:bg-[#242424] dark:text-[#6B7280]"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-[#6B7280] dark:text-[#6B7280]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3.5 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF] font-bold text-[11px] hover:bg-[#03045E] hover:text-white transition"
                      >
                        <Eye aria-hidden="true" className="w-[16px] h-[16px]" />
                        <span>View Details</span>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && !error && !filteredOrders.length && (
            <EmptyState message="No matching orders found." />
          )}
        </div>
      </section>

      {/* 6. RECENT PLATFORM AUDIT LOG */}
      <section className="rounded-3xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-[#242424] p-5 sm:p-7 shadow-xs">
        <h2 className="text-lg font-black text-[#171717] dark:text-white">Recent System Activity</h2>
        <p className="mb-5 mt-1 text-xs text-[#6B7280] dark:text-[#6B7280]">
          Audit log trail of platform events and administrative operations
        </p>
        {loading && !data ? (
          <LoadingState />
        ) : data?.activity.length ? (
          <ul className="divide-y divide-[#CCCBD0]/40 dark:divide-[#242424]">
            {data.activity.map((item) => (
              <li key={item.id} className="flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row sm:items-center">
                <span className="font-medium text-[#171717] dark:text-white">{item.message}</span>
                <time className="text-xs text-[#6B7280] dark:text-[#6B7280]" dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message="No recent administrative events recorded." />
        )}
      </section>
    </div>
  );
}

function ReferenceKpiCard({
  label,
  value,
  badge,
  trendText,
  icon,
  accentColor,
}: {
  label: string;
  value: string;
  badge: string;
  trendText: string;
  icon: React.ReactNode;
  accentColor: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-[#CCCBD0] dark:border-[#242424] bg-white dark:bg-[#242424] p-5 sm:p-6 shadow-xs hover:border-[#03045E] transition">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#6B7280] dark:text-[#6B7280]">{label}</span>
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
          style={{ backgroundColor: accentColor }}
        >
          {icon}
        </span>
      </div>
      <div className="mt-4 flex items-baseline justify-between">
        <div className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white">
          {value}
        </div>
        <div className="flex items-center gap-1 text-xs font-bold text-[#34BF87] bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] px-2 py-0.5 rounded-full border border-[#34BF87]/30 dark:border-[#34BF87]/40">
          <ArrowUpRight aria-hidden="true" className="w-[16px] h-[16px]" />
          <span>{badge}</span>
        </div>
      </div>
      <div className="mt-2 text-[11px] text-[#6B7280] dark:text-[#6B7280]">
        {trendText}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-24 items-center justify-center text-[#6B7280]" role="status">
      <RefreshCw aria-hidden="true" className="h-[20px] w-[20px] animate-spin motion-reduce:animate-none text-[var(--icon-primary)]" />
      <span className="sr-only">Loading dashboard data</span>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return <p className="py-6 text-center text-sm text-[#6B7280] dark:text-[#6B7280]">{message}</p>;
}
