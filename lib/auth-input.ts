import { z } from "zod";

export const emailInput = z.string().trim().toLowerCase().email();
export const normalizePhone = (phone: string) => phone.trim().replace(/[\s().-]/g, "");
export const phoneInput = z.string().transform(normalizePhone).pipe(
  z.string().regex(/^\+?[0-9]{7,15}$/, "Enter a valid phone number."),
);
export const passwordInput = z.string()
  .min(8, "Password must be at least 8 characters.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Password exceeds 72 bytes.");

export function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return domain ? `${name.slice(0, 1)}*****@${domain}` : "";
}
