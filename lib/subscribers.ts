import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Хранилище подписчиков с цепочкой бэкендов:
 *
 *   1. redis  — Upstash Redis по REST API (без SDK), если заданы
 *               UPSTASH_REDIS_REST_URL и UPSTASH_REDIS_REST_TOKEN;
 *   2. file   — JSON-файл (по умолчанию .data/subscribers.json),
 *               атомарная запись tmp + rename;
 *   3. memory — память процесса, если ФС недоступна для записи
 *               (serverless на Vercel без внешнего Redis).
 *
 * Флаг `persisted` в ответе true только для durable-бэкендов (redis/file),
 * `backend` сообщает, какой бэкенд реально использован.
 */

export type SubscriberBackend = "redis" | "file" | "memory";

export interface SubscriberRecord {
  email: string;
  subscribedAt: string; // ISO 8601
}

export interface AddResult {
  /** true — email уже был в списке, повторно не добавляли. */
  duplicate: boolean;
  /** false — данные живёт только в памяти процесса. */
  persisted: boolean;
  /** Какой бэкенд использован для операции. */
  backend: SubscriberBackend;
}

const REDIS_KEY = "onelife:subscribers";

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL?.trim();
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
const REDIS_AVAILABLE = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

const DEFAULT_FILE_PATH = ".data/subscribers.json";
const STORE_PATH =
  process.env.SUBSCRIBERS_FILE_PATH?.trim() || DEFAULT_FILE_PATH;

/** Активный бэкенд (может деградировать redis → file → memory). */
let backend: SubscriberBackend = REDIS_AVAILABLE ? "redis" : "file";
let memoryStore: SubscriberRecord[] = [];

/** Очередь, сериализующая операции внутри одного инстанса. */
let queue: Promise<unknown> = Promise.resolve();

function serialize<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
}

function isRecord(value: unknown): value is SubscriberRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as SubscriberRecord).email === "string" &&
    typeof (value as SubscriberRecord).subscribedAt === "string"
  );
}

// ── redis (Upstash REST) ─────────────────────────────────────────────────────

async function redisCommand(
  command: (string | number)[]
): Promise<unknown> {
  const response = await fetch(UPSTASH_URL as string, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ command }),
  });
  if (!response.ok) {
    throw new Error(`Upstash REST ${response.status}`);
  }
  const payload = (await response.json()) as { result?: unknown; error?: string };
  if (payload.error) {
    throw new Error(`Upstash error: ${payload.error}`);
  }
  return payload.result;
}

async function redisAdd(
  email: string,
  subscribedAt: string
): Promise<AddResult> {
  const result = await redisCommand([
    "HSETNX",
    REDIS_KEY,
    email,
    subscribedAt,
  ]);
  const duplicate = result !== 1 && result !== "1";
  return { duplicate, persisted: true, backend: "redis" };
}

async function redisList(): Promise<SubscriberRecord[]> {
  const result = (await redisCommand(["HGETALL", REDIS_KEY])) as Record<
    string,
    string
  > | null;
  if (!result) return [];
  return Object.entries(result)
    .filter(([email, ts]) => Boolean(email) && typeof ts === "string")
    .map(([email, ts]) => ({ email, subscribedAt: ts }))
    .sort((a, b) => a.subscribedAt.localeCompare(b.subscribedAt));
}

// ── file / memory ────────────────────────────────────────────────────────────

function isMemoryOnly(): boolean {
  return backend === "memory";
}

async function readFileStore(): Promise<SubscriberRecord[]> {
  if (isMemoryOnly()) {
    return memoryStore;
  }
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      Array.isArray((parsed as { subscribers: unknown }).subscribers)
    ) {
      return (
        (parsed as { subscribers: unknown[] }).subscribers.filter(isRecord) as
          SubscriberRecord[]
      );
    }
    return [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    // Битый файл или недоступная ФС — деградируем до памяти.
    backend = "memory";
    return memoryStore;
  }
}

async function writeFileStore(subscribers: SubscriberRecord[]): Promise<void> {
  if (isMemoryOnly()) {
    memoryStore = subscribers;
    return;
  }
  try {
    await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
    const tmp = `${STORE_PATH}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify({ subscribers }, null, 2)}\n`, "utf8");
    await fs.rename(tmp, STORE_PATH);
  } catch {
    backend = "memory";
    memoryStore = subscribers;
  }
}

async function fileAdd(email: string, subscribedAt: string): Promise<AddResult> {
  const subscribers = await readFileStore();
  const duplicate = subscribers.some((record) => record.email === email);
  if (!duplicate) {
    subscribers.push({ email, subscribedAt });
    await writeFileStore(subscribers);
  }
  return { duplicate, persisted: backend !== "memory", backend };
}

// ── публичный API ────────────────────────────────────────────────────────────

export async function addSubscriber(email: string): Promise<AddResult> {
  return serialize(async () => {
    const subscribedAt = new Date().toISOString();
    if (backend === "redis") {
      try {
        return await redisAdd(email, subscribedAt);
      } catch (err) {
        console.error("[subscribers] Redis недоступен, перехожу на файл:", err);
        backend = "file";
      }
    }
    return fileAdd(email, subscribedAt);
  });
}

export async function listSubscribers(): Promise<SubscriberRecord[]> {
  return serialize(async () => {
    if (backend === "redis") {
      try {
        return await redisList();
      } catch (err) {
        console.error("[subscribers] Redis недоступен при чтении:", err);
        backend = "file";
      }
    }
    return readFileStore();
  });
}

/** Для диагностики: текущий активный бэкенд. */
export function currentBackend(): SubscriberBackend {
  return backend;
}
