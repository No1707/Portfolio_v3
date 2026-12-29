import { profile } from "#shared/content/site";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown>>(event).catch(() => null);
  if (!body || typeof body !== "object") {
    throw createError({ statusCode: 400, statusMessage: "invalid" });
  }

  if (field(body.company, 200)) return { ok: true };

  const name = field(body.name, 100).replace(/\s+/g, " ");
  const email = field(body.email, 200);
  const message = field(body.message, 5000);
  if (!name || !EMAIL.test(email) || message.length < 10) {
    throw createError({ statusCode: 400, statusMessage: "invalid" });
  }

  const config = useRuntimeConfig();
  const key = config.resendApiKey;
  if (!key) throw createError({ statusCode: 500, statusMessage: "unconfigured" });

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.resendFrom || "Portfolio <onboarding@resend.dev>",
      to: [profile.email],
      reply_to: email,
      subject: `Portfolio — ${name}`,
      text: `${name} <${email}>\n\n${message}`,
    }),
  });

  if (!response.ok) throw createError({ statusCode: 502, statusMessage: "send" });
  return { ok: true };
});
