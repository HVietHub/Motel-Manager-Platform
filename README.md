# HouseSea | Web Application Security Assessment

[![Security regression checks](https://github.com/HVietHub/Motel-Manager-Platform/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/HVietHub/Motel-Manager-Platform/actions/workflows/security.yml)

[Assessment report](docs/SECURITY-ASSESSMENT-EN.md) · [Control mapping](docs/SECURITY-CONTROLS-EN.md) · [Test suites](tests/) · [Vietnamese write-up](docs/SECURITY-WRITEUP.vi.md)

HouseSea is a rental management application for landlords, tenants and administrators. I used it to investigate a public Git exposure, document its impact and turn remediation decisions into repeatable security tests.

**Scope** — Source review, Git history analysis, configuration hardening and isolated regression testing. The assessment did not include live exploitation or authenticated testing against production.

## Case study — Sensitive data in Git history

I found credentials, a development database and workstation paths in repository history. The database contained five account records, one contract and one invoice. Whether those records represented real people remains unconfirmed.

I rewrote the three published branches, removed generated files and database snapshots, replaced embedded demo passwords with environment variables and added checks to prevent selected private files from re-entering Git.

| Finding | Priority | Verification and status |
|---|---|---|
| HS-01 · Exposed credentials | Urgent | **Open.** The cleaned repository passed configuration checks. Provider-side revocation and session review still require evidence. |
| HS-02 · Published database snapshot | High | **Open.** The snapshot was removed from the rewritten branches. Data classification and follow-up on residual copies remain pending. |
| HS-03 · Workstation paths in generated files | Low | **Remediated in the rewritten branches.** A follow-up scan no longer matched the previously observed path pattern. |

The key distinction was between removing a secret from Git and revoking it at the provider. I tracked those as separate actions in the [finding closure criteria](docs/SECURITY-ASSESSMENT-EN.md#3-findings-and-closure-criteria).

## Security standards in practice

| Framework | How I applied it | Evidence |
|---|---|---|
| OWASP Top 10:2025 | Classified findings and recorded evidence gaps across all ten web risk categories. | [Risk coverage](docs/SECURITY-ASSESSMENT-EN.md#4-owasp-top-10-coverage) |
| OWASP ASVS 5.0.0 | Mapped selected verification objectives to ASVS chapters covering authorization, configuration, authentication and error handling. | [Chapter mapping](docs/SECURITY-CONTROLS-EN.md#owasp-web-risk-and-verification-mapping) |
| OWASP WSTG 4.2 | Defined staging test objectives and the evidence needed to assess sessions, access control and billing logic. Execution remains pending. | [Verification plan](docs/SECURITY-CONTROLS-EN.md#owasp-wstg-verification-register) |
| OWASP API Security Top 10:2023 | Catalogued 49 API route files, automated inventory checks and defined acceptance criteria for all ten API risk categories. | [API register](docs/SECURITY-CONTROLS-EN.md#owasp-api-security-top-10) |
| NIST CSF 2.0 | Mapped incident response and recovery tasks to the six functions and proposed owners for outstanding actions. | [Governance plan](docs/SECURITY-CONTROLS-EN.md#nist-governance) |
| NIST SSDF 1.1 | Added automated regression checks, pinned GitHub Actions revisions and documented remediation follow-up. | [Development practices](docs/SECURITY-CONTROLS-EN.md#secure-development-practices) |

These mappings describe assessment coverage. They do not establish an ASVS assurance level or formal compliance.

## What the tests demonstrate

**14 tests passed** in the [recorded GitHub Actions run](https://github.com/HVietHub/Motel-Manager-Platform/actions/runs/50207434158). The initial report covers eight tests. The follow-up added six.

| Tests | Control | Evidence |
|---:|---|---|
| 8 | Git exclusions, environment template defaults, password validation and five conditions that stop destructive demo seeding | [Repository and seed tests](tests/security.test.cjs) |
| 3 | Dashboard decisions for administrators, landlords and tenants, including missing or malformed roles | [Role tests](tests/controls.test.cjs) · [Access policy](proxy.ts) |
| 1 | Browser security headers and private API cache directives | [Next.js configuration](next.config.ts) |
| 1 | Changes to the tracked API route list | [Route inventory](tests/api-routes.txt) |
| 1 | SHA-512 integrity metadata format for npm registry entries | [Control tests](tests/controls.test.cjs) |

**Next verification priority — tenant isolation.** The dashboard tests simulate authentication and check navigation decisions. They cannot establish whether a landlord can access only their own rental records. The next assessment should verify record-level permissions using two independent landlords and synthetic tenant data in isolated staging.

### Reproduce the checks

Use Node.js 24, npm and Git in a fresh clone. The tests use synthetic inputs and a simulated Prisma client. They require no production credentials or database connection.

~~~sh
npm ci --ignore-scripts --no-audit --no-fund
node --test tests/security.test.cjs tests/controls.test.cjs
~~~

The [security workflow](.github/workflows/security.yml) runs the same checks on pushes and pull requests.

## Application stack

| Layer | Technology |
|---|---|
| Hosting | [Vercel](https://motel-manager-platform.vercel.app/) |
| Application | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Identity | NextAuth.js with administrator, landlord and tenant roles |
| Database | PostgreSQL on Supabase, accessed through Prisma ORM |
| Storage | Supabase Storage with S3-compatible access |
| Security automation | Node.js test runner, GitHub Actions |

See the [deployment guide](DEPLOYMENT.md) for environment configuration and local demo data.
