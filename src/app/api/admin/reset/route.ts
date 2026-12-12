// The reset code goes only to the site owner. The address stays on the server.
const RESET_TO = "jakubgrygiel.official@gmail.com";
const CODE_TTL_MS = 15 * 60 * 1000;

let lastSentAt = 0;

function resetSecret() {
  return process.env.ADMIN_RESET_SECRET || "ordononet-admin-reset-v1";
}

function hex(buffer: ArrayBuffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sign(code: string, expiresAt: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(resetSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const payload = new TextEncoder().encode(`${code}.${expiresAt}`);
  return hex(await crypto.subtle.sign("HMAC", key, payload));
}

function same(left: string, right: string) {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return diff === 0;
}

async function deliverCode(code: string) {
  const text = [
    `Kod do nowego hasła panelu OrdoNonet: ${code}`,
    "",
    "Kod działa 15 minut i tylko na urządzeniu, z którego wysłano prośbę.",
    "Jeśli to nie Ty, zignoruj tę wiadomość.",
  ].join("\n");

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "OrdoNonet <onboarding@resend.dev>",
        to: [RESET_TO],
        subject: "Kod resetu hasła — OrdoNonet",
        text,
      }),
    });
    if (!response.ok) return { ok: false as const, error: "Nie udało się wysłać kodu. Spróbuj za chwilę." };
    return { ok: true as const };
  }

  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(RESET_TO)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      _subject: "Kod resetu hasła — OrdoNonet",
      _captcha: "false",
      _template: "box",
      message: text,
    }),
  });
  if (!response.ok) return { ok: false as const, error: "Nie udało się wysłać kodu. Spróbuj za chwilę." };
  return { ok: true as const };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { action?: string; code?: string; token?: string } | null;
  if (!body) return Response.json({ ok: false, error: "Nie udało się odczytać prośby." }, { status: 400 });

  if (body.action === "send") {
    const now = Date.now();
    if (now - lastSentAt < 60_000) {
      return Response.json({ ok: false, error: "Odczekaj minutę i wyślij kod jeszcze raz." }, { status: 429 });
    }
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000).padStart(6, "0");
    const expiresAt = now + CODE_TTL_MS;
    const delivered = await deliverCode(code);
    if (!delivered.ok) return Response.json(delivered, { status: 502 });
    lastSentAt = now;
    const signature = await sign(code, expiresAt);
    return Response.json({ ok: true, token: `${expiresAt}.${signature}` });
  }

  if (body.action === "check") {
    const code = String(body.code ?? "").replace(/\s/g, "");
    const [expiresRaw, signature] = String(body.token ?? "").split(".");
    const expiresAt = Number(expiresRaw);
    if (!/^\d{6}$/.test(code) || !signature || !Number.isFinite(expiresAt) || expiresAt < Date.now()) {
      return Response.json({ ok: false, error: "Kod jest niepoprawny albo już minął." }, { status: 400 });
    }
    const expected = await sign(code, expiresAt);
    if (!same(expected, signature)) {
      return Response.json({ ok: false, error: "Kod jest niepoprawny albo już minął." }, { status: 400 });
    }
    return Response.json({ ok: true });
  }

  return Response.json({ ok: false, error: "Nieznane polecenie." }, { status: 400 });
}
