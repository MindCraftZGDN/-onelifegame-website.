import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/subscribe
 * Принимает { email } и валидирует его.
 * TODO: добавить персистентное хранилище подписчиков (CRM/БД/рассылка).
 * На Vercel serverless файловая система недоступна для записи, поэтому
 * сейчас хранение не реализовано — endpoint подтверждает только валидность
 * адреса, чтобы форма на лендинге работала end-to-end.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const email =
    typeof body === "object" &&
    body !== null &&
    "email" in body &&
    typeof (body as { email: unknown }).email === "string"
      ? ((body as { email: string }).email.trim().toLowerCase() as string)
      : "";

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "INVALID_EMAIL" },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, email });
}
