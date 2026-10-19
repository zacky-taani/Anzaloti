export default function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#02061D]">
      <main className="flex-1">{children}</main>
    </div>
  );
}
