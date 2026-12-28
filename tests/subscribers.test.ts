/**
 * Юнит-тесты lib/subscribers.ts (запуск: npm test — Node 24 strip-types,
 * без внешних зависимостей). Каждый кейс импортирует модуль с уникальным
 * query-параметром, чтобы получить свежий инстанс со своими env-настройками.
 */
import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const MODULE = "../lib/subscribers.ts";

function newTmpDir(): string {
  return path.join(
    os.tmpdir(),
    `onelife-test-${Date.now()}-${Math.random().toString(16).slice(2)}`
  );
}

function cleanup(dir: string | null | undefined) {
  if (dir) {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // временный каталог — не критично
    }
  }
}

test("file backend: сохранение, дедупликация, параллельные записи", async () => {
  const tmp = newTmpDir();
  const file = path.join(tmp, "subscribers.json");
  process.env.SUBSCRIBERS_FILE_PATH = file;
  process.env.UPSTASH_REDIS_REST_URL = "";
  process.env.UPSTASH_REDIS_REST_TOKEN = "";

  try {
    const mod = await import(`${MODULE}?case=file-basic`);
    const email = "player@example.com";

    const first = await mod.addSubscriber(email);
    assert.equal(first.duplicate, false);
    assert.equal(first.persisted, true);
    assert.equal(first.backend, "file");

    const second = await mod.addSubscriber(email);
    assert.equal(second.duplicate, true);
    assert.equal(second.persisted, true);

    // три параллельных записи разных адресов — все должны доложиться в файл
    await Promise.all([
      mod.addSubscriber("a@example.com"),
      mod.addSubscriber("b@example.com"),
      mod.addSubscriber("c@example.com"),
    ]);

    const raw = JSON.parse(readFileSync(file, "utf8"));
    const emails = raw.subscribers.map((s: { email: string }) => s.email);
    assert.deepEqual(
      emails.sort(),
      ["a@example.com", "b@example.com", "c@example.com", "player@example.com"]
    );

    const list = await mod.listSubscribers();
    assert.equal(list.length, 4);
    assert.ok(
      list.every(
        (r: { subscribedAt: string }) => !Number.isNaN(Date.parse(r.subscribedAt))
      )
    );
  } finally {
    cleanup(tmp);
  }
});

test("memory backend: недоступная ФС деградирует без падения", async () => {
  process.env.SUBSCRIBERS_FILE_PATH = "/proc/onelife/no/dir/subscribers.json";
  process.env.UPSTASH_REDIS_REST_URL = "";
  process.env.UPSTASH_REDIS_REST_TOKEN = "";

  const mod = await import(`${MODULE}?case=memory`);

  const result = await mod.addSubscriber("ghost@example.com");
  assert.equal(result.duplicate, false);
  assert.equal(result.persisted, false);
  assert.equal(result.backend, "memory");

  const again = await mod.addSubscriber("ghost@example.com");
  assert.equal(again.duplicate, true);

  const list = await mod.listSubscribers();
  assert.equal(list.length, 1);
  assert.equal(list[0].email, "ghost@example.com");
});

test("redis backend: HSETNX-дедупликация и HGETALL-выгрузка", async () => {
  process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
  process.env.SUBSCRIBERS_FILE_PATH = newTmpDir() + "/unused.json";

  const calls: { command: string[] }[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (
    _url: unknown,
    init?: { body?: string }
  ) => {
    const body = JSON.parse(init?.body ?? "{}") as { command: string[] };
    calls.push(body);
    const [cmd] = body.command;
    if (cmd === "HSETNX") {
      const added =
        calls.filter((c) => c.command[0] === "HSETNX").length === 1;
      return new Response(JSON.stringify({ result: added ? 1 : 0 }), {
        status: 200,
      });
    }
    if (cmd === "HGETALL") {
      return new Response(
        JSON.stringify({
          result: {
            "b@example.com": "2024-01-02T00:00:00.000Z",
            "a@example.com": "2024-01-01T00:00:00.000Z",
          },
        }),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify({ error: "unknown command" }), {
      status: 400,
    });
  }) as typeof fetch;

  try {
    const mod = await import(`${MODULE}?case=redis`);

    const first = await mod.addSubscriber("a@example.com");
    assert.equal(first.backend, "redis");
    assert.equal(first.duplicate, false);
    assert.equal(first.persisted, true);

    const second = await mod.addSubscriber("a@example.com");
    assert.equal(second.duplicate, true);

    const list = await mod.listSubscribers();
    assert.equal(list.length, 2);
    // сортировка по времени подписки
    assert.equal(list[0].email, "a@example.com");
    assert.equal(list[1].email, "b@example.com");

    const hsetnx = calls.filter((c) => c.command[0] === "HSETNX");
    assert.equal(hsetnx.length, 2);
    assert.deepEqual(hsetnx[0].command.slice(0, 3), [
      "HSETNX",
      "onelife:subscribers",
      "a@example.com",
    ]);
  } finally {
    globalThis.fetch = originalFetch;
    cleanup(path.dirname(process.env.SUBSCRIBERS_FILE_PATH));
  }
});

test("redis backend: недоступный Redis деградирует в файл", async () => {
  const tmp = newTmpDir();
  process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
  process.env.SUBSCRIBERS_FILE_PATH = path.join(tmp, "subscribers.json");

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("network down");
  }) as typeof fetch;

  try {
    const mod = await import(`${MODULE}?case=redis-fallback`);

    const result = await mod.addSubscriber("fallback@example.com");
    assert.equal(result.backend, "file");
    assert.equal(result.persisted, true);
    assert.equal(result.duplicate, false);

    const raw = JSON.parse(
      readFileSync(process.env.SUBSCRIBERS_FILE_PATH, "utf8")
    );
    assert.equal(raw.subscribers[0].email, "fallback@example.com");
  } finally {
    globalThis.fetch = originalFetch;
    cleanup(tmp);
  }
});
