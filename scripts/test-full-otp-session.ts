import { readFileSync } from "node:fs";

async function testFullAuth() {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") throw new Error("Authorize an OTP test before running this script.");
  const email = process.env.TEST_USER_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("Configure the authorized test account.");
  const baseUrl = "http://localhost:3000";
  if (process.argv.includes("--request")) {
    const response = await fetch(baseUrl + "/api/auth/send-otp", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
    });
    const body = await response.json();
    if (Object.keys(body).some((key) => /^(devOtp|otp|otpCode|code|token|tokenHash)$/i.test(key))) {
      throw new Error("Unexpected verification credential in the response.");
    }
    if (!response.ok || !body.success) throw new Error("Delivery was not confirmed by the application.");
    console.log("The application requested private email delivery.");
    return;
  }

  if (process.stdin.isTTY) throw new Error("Pass the privately received code through a masked local prompt via stdin.");
  const otp = readFileSync(0, "utf8").trim();
  if (!/^\d{6}$/.test(otp)) throw new Error("The verification input must contain six digits.");
  const csrf = await fetch(baseUrl + "/api/auth/csrf");
  const { csrfToken } = await csrf.json();
  const cookies = csrf.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);
  const response = await fetch(baseUrl + "/api/auth/callback/email-otp", {
    method: "POST",
    headers: { Cookie: cookies.join("; ") },
    body: new URLSearchParams({ email, otp, csrfToken, callbackUrl: baseUrl, json: "true" }),
    redirect: "manual",
  });
  cookies.push(...response.headers.getSetCookie().map((cookie) => cookie.split(";")[0]));
  const result = await fetch(baseUrl + "/api/auth/session", { headers: { Cookie: cookies.join("; ") } });
  if ((await result.json()).user?.email !== email) throw new Error("Session verification failed.");
  console.log("The private verification code created the expected session.");
}

testFullAuth().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
