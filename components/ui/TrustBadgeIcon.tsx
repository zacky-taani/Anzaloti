import { Crown, ShieldCheck, Star, Zap, type LucideIcon } from "lucide-react";

const badges = new Map<string, { Icon: LucideIcon; color: string }>([
  ["Verified Merchant", { Icon: ShieldCheck, color: "text-[var(--icon-primary)]" }],
  ["Official Store", { Icon: Crown, color: "text-[var(--color-accent-orange)]" }],
  ["Anzaloti Express", { Icon: Zap, color: "text-[var(--color-accent-orange)]" }],
  ["Top Rated Seller", { Icon: Star, color: "text-[var(--color-accent-green)]" }],
]);

export function TrustBadgeIcon({ badge, onDarkSurface = false }: {
  badge: string;
  onDarkSurface?: boolean;
}) {
  const entry = badges.get(badge);
  if (!entry) return null;

  const { Icon, color } = entry;
  const tone = onDarkSurface && Icon === ShieldCheck ? "text-[var(--color-pale-blue)]" : color;
  return <Icon size={16} aria-hidden="true" className={`inline-block align-middle ${tone}`} />;
}
