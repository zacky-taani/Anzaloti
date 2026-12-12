"use client";

import { FormEvent, useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";

type SetupResult = { secret: string; otpauthUrl: string };

export default function PlatformSecurityPage() {
  const router = useRouter();
  const [setup, setSetup] = useState<SetupResult | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/two-factor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start" }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Unable to start authenticator setup.");
        if (active) setSetup({ secret: data.secret, otpauthUrl: data.otpauthUrl });
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to start authenticator setup.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const verify = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/two-factor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", code }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Authenticator verification failed.");
      setMessage(data.message);
      setRecoveryCodes(data.recoveryCodes);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Authenticator verification failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const finishSetup = async () => {
    await signOut({ redirect: false });
    router.replace("/login");
  };

  return (
    <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <ShieldCheck aria-hidden="true" className="h-[32px] w-[32px] text-[#3BB77E]" />
        <div>
          <h1 className="text-2xl font-bold text-[#253D4E]">Secure your platform account</h1>
          <p className="text-sm text-gray-600">System Admin and System Staff accounts require an authenticator app.</p>
        </div>
      </div>

      {error && <div role="alert" className="mb-5 flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"><AlertCircle aria-hidden="true" className="h-[20px] w-[20px] shrink-0" />{error}</div>}
      {message && <div role="status" className="mb-5 flex gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"><CheckCircle2 aria-hidden="true" className="h-[20px] w-[20px] shrink-0" />{message}</div>}

      {recoveryCodes.length > 0 ? (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-amber-800">Each 20-character recovery code works once. Store them somewhere safe; they will not be shown again.</p>
          <ul className="grid grid-cols-1 gap-2 rounded-lg bg-gray-50 p-4 font-mono text-sm sm:grid-cols-2">
            {recoveryCodes.map((recoveryCode) => <li key={recoveryCode}>{recoveryCode}</li>)}
          </ul>
          <button onClick={finishSetup} className="rounded-lg bg-[#253D4E] px-5 py-3 font-bold text-white">I saved these codes — sign in</button>
        </div>
      ) : loading ? (
        <RefreshCw className="h-[20px] w-[20px] animate-spin motion-reduce:animate-none text-[#3BB77E]" aria-label="Loading setup" />
      ) : setup ? (
        <>
          <ol className="mb-6 list-decimal space-y-2 pl-5 text-sm text-gray-700">
            <li>Open Google Authenticator, Microsoft Authenticator, or another TOTP app.</li>
            <li>Add an account using this setup key: <code className="break-all rounded bg-gray-100 px-2 py-1 font-mono">{setup.secret}</code></li>
            <li>Enter the current six-digit code to confirm setup.</li>
          </ol>
          <a className="mb-6 inline-block text-sm font-semibold text-[#168857] underline" href={setup.otpauthUrl}>Open authenticator app</a>
          <form onSubmit={verify} className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="totp-code">Authenticator code</label>
            <input
              id="totp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="[0-9]{6}"
              required
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              className="h-12 flex-1 rounded-lg border border-gray-300 px-4 font-mono tracking-[0.3em]"
              placeholder="000000"
            />
            <button disabled={submitting || code.length !== 6} className="rounded-lg bg-[#253D4E] px-5 py-3 font-bold text-white disabled:opacity-50">
              {submitting ? "Verifying..." : "Enable two-factor authentication"}
            </button>
          </form>
        </>
      ) : null}
    </section>
  );
}
