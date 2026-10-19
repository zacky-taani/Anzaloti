export default function DeliveryOpsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#02061D]">Courier Dispatch & Routes</h1>
        <p className="text-sm text-[#6F767E]">
          Active shipments, pickup locations, and OTP customer handovers.
        </p>
      </div>

      <div className="anzaloti-card p-6 bg-white border border-[#E6E8EC]">
        <h3 className="font-semibold text-base text-[#02061D]">Current Assigned Route</h3>
        <p className="text-sm text-[#6F767E] mt-2">No active shipments in transit.</p>
      </div>
    </div>
  );
}
