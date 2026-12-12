import fs from "node:fs";
import nodemailer from "nodemailer";

const raw = fs.readFileSync(new URL("../.env", import.meta.url), "utf8");

function readEnv(name) {
  const match = raw.match(new RegExp(`^${name}=(.*)$`, "m"));
  if (!match) return "";
  return match[1].trim().replace(/^"|"$/g, "");
}

const user = readEnv("GMAIL_USER");
const pass = readEnv("GMAIL_APP_PASSWORD");
const to = "isesharafdin@gmail.com";

console.log(`sender=${user}`);
console.log(`to=${to}`);
console.log(`passwordPlaceholder=${pass === "local_dev_password"}`);
console.log(`passwordLength=${pass.length}`);

const transport = nodemailer.createTransport({
  service: "gmail",
  auth: { user, pass },
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 15_000,
});

try {
  const info = await transport.sendMail({
    from: `"Anzaloti" <${user}>`,
    to,
    subject: "Anzaloti test email",
    text: "This is a test email from the Anzaloti local app. If you received it, Gmail SMTP is working.",
  });
  console.log(`accepted=${JSON.stringify(info.accepted)}`);
  console.log(`rejected=${JSON.stringify(info.rejected)}`);
  console.log(`response=${info.response}`);
} catch (error) {
  const err = error instanceof Error ? error : new Error(String(error));
  console.log(`code=${"code" in err ? err.code : ""}`);
  console.log(`responseCode=${"responseCode" in err ? err.responseCode : ""}`);
  console.log(`response=${"response" in err ? err.response : err.message}`);
  process.exitCode = 1;
}
