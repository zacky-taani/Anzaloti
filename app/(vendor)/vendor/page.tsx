export default function VendorDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#02061D]">Vendor Dashboard / Xarunta Ganacsadaha</h1>
        <p className="text-sm text-[#6F767E]">
          Manage your branches, catalogue, inventory, and customer orders.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="anzaloti-card p-6 bg-white border border-[#E6E8EC]">
          <span className="text-xs uppercase text-[#6F767E] font-semibold">Active Branches</span>
          <div className="text-3xl font-extrabold text-[#02061D] mt-2">1</div>
        </div>
        <div className="anzaloti-card p-6 bg-white border border-[#E6E8EC]">
          <span className="text-xs uppercase text-[#6F767E] font-semibold">Pending Orders</span>
          <div className="text-3xl font-extrabold text-[#FE974A] mt-2">0</div>
        </div>
        <div className="anzaloti-card p-6 bg-white border border-[#E6E8EC]">
          <span className="text-xs uppercase text-[#6F767E] font-semibold">Available Payout</span>
          <div className="text-3xl font-extrabold text-[#34BF87] mt-2">$0.00</div>
        </div>
      </div>
    </div>
  );
}
