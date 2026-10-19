export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#02061D]">
      <div className="flex">
        {/* Vendor Sidebar */}
        <aside className="w-64 border-r border-[#E6E8EC] bg-white min-h-screen p-5 hidden md:block">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-9 w-9 rounded-xl bg-[#3B59E4] flex items-center justify-center font-bold text-white text-lg">
              A
            </div>
            <span className="font-extrabold text-lg text-[#02061D]">Vendor Hub</span>
          </div>
          <nav className="space-y-1 text-sm font-medium">
            <div className="px-3 py-2 rounded-xl bg-blue-50 text-[#3B59E4] font-semibold">
              Dashboard / Warbixin
            </div>
          </nav>
        </aside>
        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b border-[#E6E8EC] bg-white px-6 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#6F767E]">Merchant Management Portal</h2>
            <div className="flex items-center gap-3">
              <span className="badge-status badge-pending">Shop Verification Pending</span>
            </div>
          </header>
          <main className="p-6 flex-1 bg-[#F4F5F7]">{children}</main>
        </div>
      </div>
    </div>
  );
}
