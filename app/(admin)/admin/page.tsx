export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">System Admin Portal</h1>
          <p className="text-sm text-[#9A9FA5]">
            Platform governance, KYC verification, and commission controls.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="anzaloti-card p-6 bg-[#1A1D1F] border-[#272B30]">
          <span className="text-xs uppercase text-[#9A9FA5] font-semibold">Total Shops</span>
          <div className="text-3xl font-extrabold text-white mt-2">0</div>
        </div>
        <div className="anzaloti-card p-6 bg-[#1A1D1F] border-[#272B30]">
          <span className="text-xs uppercase text-[#9A9FA5] font-semibold">Pending Approvals</span>
          <div className="text-3xl font-extrabold text-[#FE974A] mt-2">0</div>
        </div>
        <div className="anzaloti-card p-6 bg-[#1A1D1F] border-[#272B30]">
          <span className="text-xs uppercase text-[#9A9FA5] font-semibold">Platform GMV</span>
          <div className="text-3xl font-extrabold text-[#34BF87] mt-2">$0.00</div>
        </div>
      </div>
    </div>
  );
}
