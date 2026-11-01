export default function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#171717] text-[#171717] dark:text-white transition-colors duration-200">
      <main className="flex-1">{children}</main>
    </div>
  );
}
