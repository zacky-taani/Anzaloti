"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShieldCheck, Truck } from "lucide-react";
import dynamic from "next/dynamic";

const FleetMap = dynamic(() => import("@/components/admin/FleetMap"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-2xl bg-white" />,
});

type KycDocument = { type: string; fileUrl: string; fileName: string; mimeType: string };
type Courier = {
  id: string;
  userId: string;
  status: string;
  isApproved: boolean;
  kycStatus: string;
  kycDocuments: string;
  documents: KycDocument[];
  tier: string;
  tierOverride: string | null;
  currentLat: number | null;
  currentLng: number | null;
  mobileMoneyProvider: string | null;
  mobileMoneyPhone: string | null;
  mobileMoneyVerified: boolean;
  backgroundCheckStatus: string;
  totalDeliveries: number;
  rating: number;
  incidentCount: number;
  vehicleClass: string;
  vehiclePlate: string;
  applicant: { name: string | null; email: string; phone: string | null } | null;
};
type Route = { id: string; routeNumber: string; status: string; courierId: string | null; deliveryAddress: string };
type ReadyOrder = {
  id: string;
  orderNumber: string;
  shopId: string;
  branchId: string;
  shippingAddress: string | null;
  deliveryFee: number;
  customerName: string | null;
};

export default function AdminCouriersPage() {
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [readyOrders, setReadyOrders] = useState<ReadyOrder[]>([]);
  const [reviewChecks, setReviewChecks] = useState<Record<string, { mobileMoneyVerified: boolean; backgroundCheckStatus: "Pending" | "Passed" | "Failed"; rejectionReason: string }>>({});
  const [reassignments, setReassignments] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadFleet = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/couriers");
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to load fleet.");
      setCouriers(data.couriers);
      setRoutes(data.routes);
      setReadyOrders(data.readyOrders);
      setReviewChecks((current) => {
        const next = { ...current };
        for (const courier of data.couriers as Courier[]) {
          next[courier.id] ||= {
            mobileMoneyVerified: courier.mobileMoneyVerified,
            backgroundCheckStatus: courier.backgroundCheckStatus as "Pending" | "Passed" | "Failed",
            rejectionReason: "",
          };
        }
        return next;
      });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Unable to load fleet." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadFleet(); }, [loadFleet]);

  async function submitAction(key: string, body: Record<string, unknown>, method = "PATCH") {
    setSubmitting(key);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/couriers", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to update fleet.");
      setNotice({ type: "success", text: "Fleet update saved." });
      await loadFleet();
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Unable to update fleet." });
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-[#171717]"><Truck aria-hidden="true" className="h-[24px] w-[24px] text-[var(--icon-primary)]" /> Courier Fleet</h1>
          <p className="mt-1 text-sm text-[#6B7280]">Review courier KYC and safety checks, then reassign unaccepted dispatch routes.</p>
        </div>
        <button onClick={() => void loadFleet()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#CCCBD0] bg-white px-3 py-2 text-sm font-bold">
          <RefreshCw aria-hidden="true" className={`h-[16px] w-[16px] ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} /> Refresh
        </button>
      </header>
      {notice && <div role="status" className={`rounded-xl border p-3 text-sm ${notice.type === "success" ? "border-[#34BF87]/30 bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : "border-[#FF4747]/30 bg-[rgba(255,71,71,0.12)] text-[#FF4747]"}`}>{notice.text}</div>}
      {loading ? <div className="rounded-2xl border bg-white p-12 text-center text-sm text-[#6B7280]">Loading fleet...</div> : (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-4">
            <h2 className="text-lg font-black text-[#171717]">Courier applications ({couriers.length})</h2>
            {couriers.length === 0 ? <div className="rounded-2xl border bg-white p-8 text-sm text-[#6B7280]">No courier applications have been submitted.</div> : couriers.map((courier) => {
              const checks = reviewChecks[courier.id] || { mobileMoneyVerified: courier.mobileMoneyVerified, backgroundCheckStatus: "Pending" as const, rejectionReason: "" };
              return (
                <article key={courier.id} className="space-y-4 rounded-2xl border border-[#CCCBD0] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#171717]">{courier.applicant?.name || courier.applicant?.email || courier.userId}</h3>
                      <p className="text-xs text-[#6B7280]">{courier.vehicleClass} · {courier.vehiclePlate} · {courier.status}</p>
                      <p className="mt-1 text-xs text-[#6B7280]">Mobile money: {courier.mobileMoneyProvider || "Not provided"} {courier.mobileMoneyPhone || ""}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${courier.kycStatus === "Approved" ? "bg-[rgba(52,191,135,0.12)] text-[#34BF87]" : courier.kycStatus === "Rejected" ? "bg-[rgba(255,71,71,0.12)] text-[#FF4747]" : "bg-[rgba(254,151,74,0.12)] text-[#FE974A]"}`}>{courier.kycStatus}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {courier.documents.map((document) => (
                      <a key={document.fileUrl} href={document.fileUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-[#CCCBD0] px-3 py-2 text-xs font-bold text-[#03045E] hover:bg-[#EFF4FF]">{document.type}: {document.fileName}</a>
                    ))}
                  </div>
                  {courier.kycStatus !== "Approved" && (
                    <div className="grid gap-3 border-t border-[#CCCBD0] pt-4 sm:grid-cols-2">
                      <label className="flex items-center gap-2 text-sm font-semibold">
                        <input type="checkbox" checked={checks.mobileMoneyVerified} onChange={(event) => setReviewChecks((current) => ({ ...current, [courier.id]: { ...checks, mobileMoneyVerified: event.target.checked } }))} />
                        Mobile-money account verified
                      </label>
                      <label className="text-sm font-semibold">Safety/background check
                        <select value={checks.backgroundCheckStatus} onChange={(event) => setReviewChecks((current) => ({ ...current, [courier.id]: { ...checks, backgroundCheckStatus: event.target.value as typeof checks.backgroundCheckStatus } }))} className="mt-1 block w-full rounded-lg border border-[#CCCBD0] bg-white px-3 py-2">
                          <option value="Pending">Pending</option><option value="Passed">Passed</option><option value="Failed">Failed</option>
                        </select>
                      </label>
                      <label className="text-sm font-semibold sm:col-span-2">Rejection reason (required to reject)
                        <input value={checks.rejectionReason} onChange={(event) => setReviewChecks((current) => ({ ...current, [courier.id]: { ...checks, rejectionReason: event.target.value } }))} className="mt-1 block w-full rounded-lg border border-[#CCCBD0] px-3 py-2" maxLength={1000} />
                      </label>
                      <div className="flex gap-2 sm:col-span-2">
                        <button disabled={submitting === courier.id} onClick={() => void submitAction(courier.id, { action: "review", courierId: courier.id, decision: "Approved", mobileMoneyVerified: checks.mobileMoneyVerified, backgroundCheckStatus: checks.backgroundCheckStatus })} className="inline-flex items-center gap-2 rounded-xl bg-[#03045E] px-4 py-2 text-sm font-bold text-white disabled:opacity-50"><ShieldCheck aria-hidden="true" className="h-[16px] w-[16px]" /> Approve & activate</button>
                        <button disabled={submitting === courier.id} onClick={() => void submitAction(courier.id, { action: "review", courierId: courier.id, decision: "Rejected", mobileMoneyVerified: checks.mobileMoneyVerified, backgroundCheckStatus: checks.backgroundCheckStatus, rejectionReason: checks.rejectionReason })} className="rounded-xl border border-[#FF4747]/30 px-4 py-2 text-sm font-bold text-[#FF4747] disabled:opacity-50">Reject</button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
          <section className="space-y-4">
            <h2 className="text-lg font-black text-[#171717]">Live fleet map ({couriers.filter((courier) => courier.status === "Online" && courier.currentLat !== null && courier.currentLng !== null).length} with GPS)</h2>
            <FleetMap couriers={couriers
              .filter((courier): courier is Courier & { currentLat: number; currentLng: number } =>
                courier.status === "Online" && courier.currentLat !== null && courier.currentLng !== null
              )
              .map((courier) => ({
                id: courier.id,
                name: courier.applicant?.name || courier.userId,
                lat: courier.currentLat,
                lng: courier.currentLng,
                vehicleClass: courier.vehicleClass,
                tier: courier.tier,
              }))} />
            <p className="text-[11px] text-[#6B7280]">Map tiles © OpenStreetMap contributors. Online couriers without a GPS fix are listed below without a map marker.</p>
            {couriers.filter((courier) => courier.status === "Online").map((courier) => (
              <article key={`live-${courier.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CCCBD0] bg-white p-4">
                <div>
                  <p className="font-bold">{courier.applicant?.name || courier.userId}</p>
                  <p className="text-xs text-[#6B7280]">
                    {courier.currentLat !== null && courier.currentLng !== null
                      ? `${courier.currentLat.toFixed(5)}, ${courier.currentLng.toFixed(5)}`
                      : "Location not yet reported"} · {courier.vehicleClass} · {courier.tier}
                  </p>
                </div>
                {courier.currentLat !== null && courier.currentLng !== null && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${encodeURIComponent(courier.currentLat)}&mlon=${encodeURIComponent(courier.currentLng)}#map=16/${encodeURIComponent(courier.currentLat)}/${encodeURIComponent(courier.currentLng)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[#CCCBD0] px-3 py-2 text-xs font-bold text-[#03045E]"
                  >
                    Open map
                  </a>
                )}
              </article>
            ))}
            {couriers.every((courier) => courier.status !== "Online") && <div className="rounded-2xl border bg-white p-8 text-sm text-[#6B7280]">No couriers are online.</div>}

            <h2 className="pt-4 text-lg font-black text-[#171717]">Courier tier management</h2>
            {couriers.filter((courier) => courier.isApproved && courier.kycStatus === "Approved").map((courier) => (
              <article key={`tier-${courier.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CCCBD0] bg-white p-4">
                <div>
                  <p className="font-bold">{courier.applicant?.name || courier.userId} · {courier.tier}</p>
                  <p className="text-xs text-[#6B7280]">{courier.totalDeliveries} deliveries · {courier.rating.toFixed(2)} rating · {courier.incidentCount} incidents</p>
                </div>
                <select
                  aria-label={`Set tier for ${courier.applicant?.name || courier.userId}`}
                  value={courier.tier}
                  disabled={submitting === `tier-${courier.id}`}
                  onChange={(event) => void submitAction(`tier-${courier.id}`, { action: "set_tier", courierId: courier.id, tier: event.target.value })}
                  className="rounded-lg border border-[#CCCBD0] bg-white px-3 py-2 text-sm"
                >
                  <option value="Active">Active</option><option value="VerifiedPro">Verified Pro</option><option value="EliteCaptain">Elite Captain</option>
                </select>
              </article>
            ))}

            <h2 className="text-lg font-black text-[#171717]">Ready to dispatch ({readyOrders.length})</h2>
            {readyOrders.map((order) => (
              <article key={order.id} className="space-y-3 rounded-2xl border border-[#CCCBD0] bg-white p-5">
                <div>
                  <h3 className="font-bold">{order.orderNumber} · ${order.deliveryFee.toFixed(2)}</h3>
                  <p className="text-xs text-[#6B7280]">{order.customerName || "Customer"} · {order.shippingAddress}</p>
                </div>
                <div className="flex gap-2">
                  <select aria-label={`Courier for ${order.orderNumber}`} value={reassignments[`order:${order.id}`] || ""} onChange={(event) => setReassignments((current) => ({ ...current, [`order:${order.id}`]: event.target.value }))} className="min-w-0 flex-1 rounded-lg border border-[#CCCBD0] bg-white px-3 py-2 text-sm">
                    <option value="">Select online courier</option>
                    {couriers.filter((courier) => courier.isApproved && courier.kycStatus === "Approved" && courier.status === "Online").map((courier) => <option key={courier.id} value={courier.id}>{courier.applicant?.name || courier.userId} · {courier.tier}</option>)}
                  </select>
                  <button disabled={!reassignments[`order:${order.id}`] || submitting === order.id} onClick={() => void submitAction(order.id, { action: "create_route", orderId: order.id, courierId: reassignments[`order:${order.id}`] }, "POST")} className="rounded-xl bg-[#03045E] px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Dispatch</button>
                </div>
              </article>
            ))}
            {readyOrders.length === 0 && <div className="rounded-2xl border bg-white p-8 text-sm text-[#6B7280]">No paid delivery orders are ready for dispatch.</div>}

            <h2 className="pt-4 text-lg font-black text-[#171717]">Unaccepted routes ({routes.length})</h2>
            {routes.length === 0 ? <div className="rounded-2xl border bg-white p-8 text-sm text-[#6B7280]">No pending or unaccepted routes require reassignment.</div> : routes.map((route) => (
              <article key={route.id} className="space-y-3 rounded-2xl border border-[#CCCBD0] bg-white p-5">
                <div><h3 className="font-bold">{route.routeNumber} · {route.status}</h3><p className="text-xs text-[#6B7280]">{route.deliveryAddress}</p></div>
                <div className="flex gap-2">
                  <select aria-label={`Courier for ${route.routeNumber}`} value={reassignments[route.id] || ""} onChange={(event) => setReassignments((current) => ({ ...current, [route.id]: event.target.value }))} className="min-w-0 flex-1 rounded-lg border border-[#CCCBD0] bg-white px-3 py-2 text-sm">
                    <option value="">Select online courier</option>
                    {couriers.filter((courier) => courier.isApproved && courier.kycStatus === "Approved" && courier.status === "Online").map((courier) => <option key={courier.id} value={courier.id}>{courier.applicant?.name || courier.userId} · {courier.tier}</option>)}
                  </select>
                  <button disabled={!reassignments[route.id] || submitting === route.id} onClick={() => void submitAction(route.id, { action: "reassign", routeId: route.id, courierId: reassignments[route.id] })} className="rounded-xl bg-[#171717] px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Assign</button>
                </div>
              </article>
            ))}
          </section>
        </div>
      )}
    </main>
  );
}
