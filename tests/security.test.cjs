const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

test("Private files are ignored and absent from the index", () => {
  for (const path of [".env", ".env.local", ".vercel/project.json", "prisma/test.db", "prisma/update-admin-password.ts"]) {
    assert.equal(git("check-ignore", "--no-index", path), path);
    assert.equal(git("ls-files", "--", path), "");
  }
});

test("The tracked environment template contains no private values", () => {
  const template = git("show", ":.env.example");
  assert.match(template, /^NEXTAUTH_SECRET=$/m);
  for (const line of template.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    assert.ok(/^[A-Z0-9_]+=$/.test(line) ||
      ["NEXTAUTH_URL=http://localhost:3000", "SMTP_PORT=587", "ALLOW_LOCAL_SEED=false"].includes(line));
  }
});

function compile(path) {
  return ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
  }).outputText;
}

test("Password helper enforces the documented local rules", () => {
  const exports = {};
  vm.runInNewContext(compile("lib/validation/password-validation.ts"), { exports });
  for (const value of ["", "Aa1!abc", "aaaaaaaa1!", "AAAAAAAA1!", "Abcdefgh!", "Abcdefg1"]) {
    assert.equal(exports.validatePassword(value).isValid, false);
  }
  assert.equal(exports.validatePassword("Abcdef1!").isValid, true);
});

const local = { ALLOW_LOCAL_SEED: "true", DATABASE_URL: "postgresql://localhost/demo" };
for (const [name, env, expected] of [
  ["no consent", {}, /explicit permission/],
  ["production", { ...local, NODE_ENV: "production" }, /explicit permission/],
  ["Vercel", { ...local, VERCEL: "1" }, /explicit permission/],
  ["remote database", { ...local, DATABASE_URL: "postgresql://example.invalid/demo" }, /local database/],
  ["missing password", local, /TEST_LANDLORD_PASSWORD/]
]) {
  test("Seed stops before database operations: " + name, async () => {
    const errors = [];
    const calls = [];
    class FakeClient {
      constructor() {
        return new Proxy({}, { get(_, key) {
          if (key === "$disconnect") return async () => {};
          calls.push(key);
          throw Error("Unexpected database access");
        } });
      }
    }
    const result = vm.runInNewContext(compile("prisma/seed.ts"), {
      exports: {}, URL, Buffer,
      process: { env, exit: code => assert.equal(code, 1) },
      console: { error: error => errors.push(error.message), log() {} },
      require(id) {
        if (id === "@prisma/client") return { PrismaClient: FakeClient };
        if (id === "bcryptjs") return {};
        throw Error("Unexpected import");
      }
    });
    await result;
    assert.deepEqual(calls, []);
    assert.equal(errors.length, 1);
    assert.match(errors[0], expected);
  });
}
