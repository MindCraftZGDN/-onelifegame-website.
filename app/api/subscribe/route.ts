import { NextResponse } from "next/server";
import { addSubscriber, currentBackend, listSubscribers } from "@/lib/subscribers";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/subscribe
 * Принимает { email }, валидирует и сохраняет подписчика
 * (JSON-файл, дедупликация по адресу; при недоступной ФС — память).
 * Ответ: { ok: true, email, duplicate, persisted }.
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

  const result = await addSubscriber(email);

  return NextResponse.json({ ok: true, email, ...result });
}

/**
 * GET /api/subscribe — выгрузка списка подписчиков.
 * Защищён ключом ADMIN_API_KEY (заголовок Authorization: Bearer <ключ>).
 * Пока ключ не задан в env, endpoint всегда отвечает 401 —
 * чтобы список адресов не оказался публичным.
 */
export async function GET(request: Request) {
  const adminKey = process.env.ADMIN_API_KEY?.trim();
  const authorization = request.headers.get("authorization") ?? "";

  if (!adminKey || authorization !== `Bearer ${adminKey}`) {
    return NextResponse.json(
      { ok: false, error: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  const subscribers = await listSubscribers();

  return NextResponse.json({
    ok: true,
    count: subscribers.length,
    backend: currentBackend(),
    subscribers,
  });
}
