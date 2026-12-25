import { ShieldCheck, type LucideIcon } from "lucide-react";

const badges = new Map<string, { Icon: LucideIcon; color: string }>([
  ["Verified Merchant", { Icon: ShieldCheck, color: "text-[var(--icon-primary)]" }],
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
