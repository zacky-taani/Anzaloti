export default function DeliveryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#171717]">
      <header className="h-16 border-b border-[#CCCBD0] bg-white px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-[#FE974A] flex items-center justify-center font-bold text-white text-base">
            D
          </div>
          <span className="font-bold text-[#171717]">Anzaloti-Delivery Ops</span>
        </div>
        <span className="badge-status badge-success">Online & Available</span>
      </header>
      <main className="p-4 sm:p-6 max-w-4xl mx-auto">{children}</main>
    </div>
  );
}
