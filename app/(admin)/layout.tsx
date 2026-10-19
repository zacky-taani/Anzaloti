export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark min-h-screen bg-[#111315] text-[#FFFFFF]">
      <div className="flex">
        {/* Placeholder Admin Sidebar */}
        <aside className="w-64 border-r border-[#272B30] bg-[#16181A] min-h-screen p-5 hidden md:block">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-9 w-9 rounded-xl bg-[#3B59E4] flex items-center justify-center font-bold text-white text-lg">
              A
            </div>
            <span className="font-extrabold text-lg text-white">Anzaloti Admin</span>
          </div>
          <nav className="space-y-1 text-sm font-medium">
            <div className="px-3 py-2 rounded-xl bg-[#272B30] text-white">
              Platform Overview
            </div>
          </nav>
        </aside>
        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b border-[#272B30] bg-[#16181A] px-6 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#9A9FA5]">System Administration</h2>
            <div className="flex items-center gap-3">
              <span className="badge-status badge-success">Live System</span>
            </div>
          </header>
          <main className="p-6 flex-1 bg-[#111315]">{children}</main>
        </div>
      </div>
    </div>
  );
}
