const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function loadModule(file, mocks = {}) {
  const result = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    reportDiagnostics: true
  });
  assert.equal(result.diagnostics.length, 0);
  const exports = {};
  vm.runInNewContext(result.outputText, {
    exports, URL, process: { cwd: () => process.cwd() },
    require(name) {
      assert.ok(Object.hasOwn(mocks, name));
      return mocks[name];
    }
  });
  return exports;
}

test("Global browser headers and API cache policy", async () => {
  const config = loadModule("next.config.ts").default;
  assert.equal(config.poweredByHeader, false);
  const rules = await config.headers();
  const headers = path => Object.fromEntries(rules.find(r => r.source === path).headers.map(h => [h.key, h.value]));
  const global = headers("/:path*");
  assert.equal(global["X-Content-Type-Options"], "nosniff");
  assert.equal(global["X-Frame-Options"], "SAMEORIGIN");
  assert.equal(global["Referrer-Policy"], "strict-origin-when-cross-origin");
  const directives = global["Content-Security-Policy"].split(";").map(d => d.trim());
  for (const item of ["frame-ancestors 'self'", "object-src 'none'", "base-uri 'self'"]) {
    assert.ok(directives.includes(item));
  }
  assert.equal(headers("/api/:path*")["Cache-Control"], "private, no-store");
});

const proxy = loadModule("proxy.ts", {
  "next-auth/middleware": { withAuth: (handler, options) => ({ handler, options }) },
  "next/server": { NextResponse: { next: () => "continue", redirect: url => url.pathname } }
});
function decision(role, area) {
  const pathname = "/" + area + "/dashboard";
  return proxy.default.handler({
    url: "https://example.invalid" + pathname,
    nextUrl: { pathname }, nextauth: { token: role === null ? null : { role } }
  });
}

for (const area of ["admin", "landlord", "tenant"]) {
  test("Dashboard role policy for " + area, () => {
    assert.ok(proxy.config.matcher.includes("/" + area + "/:path*"));
    for (const role of ["ADMIN", "LANDLORD", "TENANT"]) {
      const home = role.toLowerCase();
      assert.equal(decision(role, area), home === area ? "continue" : "/" + home + "/dashboard");
    }
    for (const role of [null, undefined, "UNKNOWN", ["TENANT"]]) {
      assert.equal(decision(role, area), "/login");
    }
    assert.equal(proxy.default.options.callbacks.authorized({ token: null }), false);
  });
}

test("Tracked API route files match the reviewed inventory", () => {
  const expected = readFileSync("tests/api-routes.txt", "utf8").trim().split(/\r?\n/);
  const files = execFileSync("git", ["ls-files", "-z", "--", "app/api", "src/app/api", "pages/api", "src/pages/api"], {encoding:"utf8"});
  const actual = files.split("\0").filter(f => /(?:^|\/)route\.[jt]sx?$/.test(f) || /^(src\/)?pages\/api\/.+\.[jt]sx?$/.test(f));
  assert.ok(actual.length > 0);
  assert.deepEqual(actual, expected);
});

test("Registry packages have SHA-512 integrity metadata", () => {
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
  const entries = Object.values(lock.packages).filter(p => p.resolved?.startsWith("https://registry.npmjs.org/"));
  assert.ok(entries.length > 0);
  for (const entry of entries) assert.match(entry.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
});
