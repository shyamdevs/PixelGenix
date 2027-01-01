import { test } from "node:test";
import assert from "node:assert/strict";
import next from "../next.config.mjs";

test("production browser policy and admin cache", async () => {
  const rules = await next.headers();
  const get = (source, key) =>
    rules.find((r) => r.source === source)?.headers.find((h) => h.key === key)
      ?.value;
  assert.equal(next.poweredByHeader, false);
  assert.match(
    get("/:path*", "Content-Security-Policy"),
    /frame-ancestors 'self'/,
  );
  assert.match(get("/:path*", "Content-Security-Policy"), /form-action 'self'/);
  assert.equal(get("/:path*", "X-Content-Type-Options"), "nosniff");
  assert.match(get("/admin/:path*", "Cache-Control"), /no-store/);
  process.env.CSP_REPORT_URL =
    "https://api.example.test/api/security/csp-report";
  assert(
    (await next.headers())[0].headers.some(
      (h) => h.key === "Content-Security-Policy-Report-Only",
    ),
  );
  process.env.CSP_REPORT_URL = "http://example.test/";
  await assert.rejects(() => next.headers());
});

import { watchRecord } from "../src/components/credentials/privacy.mjs";
test("private certificate headers and idle close after tab suspension", async () => {
  delete process.env.CSP_REPORT_URL;
  const rules = await next.headers();
  const headers = Object.fromEntries(
    rules
      .find((r) => r.source === "/verify-internship/:path*")
      .headers.map((h) => [h.key, h.value]),
  );
  assert.match(headers["Cache-Control"], /no-store/);
  assert.equal(headers["Referrer-Policy"], "no-referrer");
  const win = new EventTarget(),
    doc = new EventTarget();
  let time = 0,
    closed = 0,
    tick;
  win.setTimeout = (fn) => {
    tick = fn;
  };
  win.clearTimeout = () => {};
  const stop = watchRecord(
    win,
    doc,
    () => closed++,
    () => time,
  );
  time = 280000;
  win.dispatchEvent(new Event("keydown"));
  time = 300000;
  tick();
  assert.equal(closed, 0);
  time = 580001;
  doc.dispatchEvent(new Event("visibilitychange"));
  win.dispatchEvent(new Event("pageshow"));
  stop();
  assert.equal(closed, 1);
});
