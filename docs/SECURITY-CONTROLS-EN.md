# HouseSea security controls and verification plan

**Public summary · 18 December 2026 · Local changes based on 5b2d0b8**

## Release decision

Keep HS-01 and HS-02 in the [original assessment](SECURITY-ASSESSMENT-EN.md) open until service owners document credential retirement and the data owner classifies the historical database records. The new controls reduce recurrence risk. They cannot establish who accessed earlier copies.

This review covers selected controls. It does not establish an ASVS level, NIST maturity tier or production security certification. Local evidence comes from automated tests. Configured controls require deployment evidence. Pending items have no acceptance decision.

## Evidence register

| ID | Observed result | Boundary |
|---|---|---|
| E1 | [Eight original tests](../tests/security.test.cjs) passed | Git hygiene, environment template, password helper and five destructive seed refusal cases |
| E2 | [Three dashboard tests](../tests/controls.test.cjs) passed | Three roles across three areas and invalid role handling. The authentication wrapper and responses are simulated. |
| E3 | One [response policy](../next.config.ts) test passed | Framing, object embedding, base URLs, MIME sniffing, referrer disclosure and API cache configuration. The CSP does not restrict scripts. |
| E4 | One [inventory](../tests/api-routes.txt) test passed | 49 tracked route files match the snapshot. Methods, rewrites and external deployments are outside the check. |
| E5 | One [lockfile](../package-lock.json) test passed | SHA-512 metadata format for 983 npm registry entries. No advisory or provenance determination. |
| E6 | [GitHub workflow](../.github/workflows/security.yml) configured | Read-only repository permission, pinned action revisions and locked installation with lifecycle scripts disabled. Remote execution pending. |

Run from the repository root with Node.js 24, Git and installed development dependencies.

    node --test tests/security.test.cjs tests/controls.test.cjs

Local result was 14 passed, zero failed or skipped. The project type check passed after regenerating Prisma Client. No database migration occurred. The workflow runs the regression suites. Confirm a successful Actions run and configure any required merge checks separately.

## OWASP web risk and verification mapping

The [OWASP Top 10:2025](https://top10.owasp.org/2025/) organizes the risks. [ASVS 5.0.0](https://owasp.org/www-project-application-security-verification-standard/) supplies verification objectives. These mappings use chapter numbers. Individual requirements need applicability decisions and independent evidence.

| Web risk | ASVS chapters | Evidence and remaining work |
|---|---|---|
| A01 Access control | V8 | E2 local. Verify record ownership independently of navigation. |
| A02 Configuration | V3, V13 | E1 and E3 local. Verify headers at the hosting boundary. |
| A03 Supply chain | V15 | E5 local, E6 configured. Record advisory reviews. |
| A04 Cryptography | V11, V13 | HS-01 open. Obtain retirement records for exposed keys. |
| A05 Injection | V1, V2 | Pending. Document server validation and parameter binding contracts. |
| A06 Design | V15 | E1 covers seeding only. Approve a billing and identity trust diagram. |
| A07 Authentication | V6, V7 | E1 covers a helper. Record session revocation and account recovery outcomes. |
| A08 Integrity | V2, V4 | Pending. Require authenticated payment events and one transition per transaction. |
| A09 Logging | V16 | Pending. Record a redacted security event and alert receipt. |
| A10 Exceptional conditions | V16 | E1 covers early seed refusal. Verify consistent billing state after simulated service failures. |

## OWASP WSTG verification register

Use [WSTG 4.2](https://owasp.org/www-project-web-security-testing-guide/) for independent QA on isolated staging with synthetic accounts. All procedures below await staging evidence.

| Guide section | Related local evidence | Required QA record |
|---|---|---|
| 4.2 Configuration and deployment | E1, E3 | Redacted headers and cache behavior after the hosting layer |
| 4.4 Authentication | E1 | Approved password and recovery policy compared with observed outcomes |
| 4.5 Authorization | E2 | Ownership matrix for two independent landlords and their respective tenants |
| 4.6 Session management | Pending | Session expiry and logout results |
| 4.8 Error handling | E1 | Sanitized errors and correlation IDs |
| 4.10 Business logic | Pending | Reconciliation showing one final invoice state per payment |
| 4.11 Client-side testing | E3 | Browser evidence for the approved embedding policy |

Record build identifier, expected and observed outcomes, reviewer, date and redacted evidence. Stop if a real customer record or production transaction appears.

## OWASP API Security Top 10

The [2023 API risk list](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) is tracked separately. Dashboard redirects cannot establish API permissions.

| ID | HouseSea acceptance criterion | Status |
|---|---|---|
| API1 Object authorization | Rental records stay within the requesting user’s authorized scope. | Pending |
| API2 Authentication | Revoked and expired sessions cannot authorize operations. | Pending |
| API3 Property authorization | Readable and writable fields follow the role policy. | Pending |
| API4 Resource consumption | Owners approve pagination, upload, email and AI usage budgets. | Pending |
| API5 Function authorization | Administrative actions enforce server-side role decisions. | Pending |
| API6 Sensitive business flows | Invoices and payments follow documented state rules. | Pending |
| API7 Server-side request forgery | Outbound destinations follow an approved destination policy. | Pending |
| API8 Configuration | Private responses remain uncached at the edge. | E3 local, delivery pending |
| API9 Inventory | Route changes trigger review of methods, owners and data classes. | E4 local, metadata pending |
| API10 Third-party APIs | Provider responses meet validation, timeout and failure-handling contracts. | Pending |

When routes change intentionally, stage the route files, review the updated Git list and amend the snapshot in the same change. Record methods, roles, data classification and service owner in the review.

## NIST governance

[CSF 2.0](https://www.nist.gov/cyberframework) organizes operational accountability. Owners below are proposed assignments.

| Function | Owner | Evidence required |
|---|---|---|
| Govern | Project owner | Risk register, assigned owners and exception expiry dates |
| Identify | Engineering | E4 plus provider, data and dependency inventory |
| Protect | Engineering | E1–E6, deployment checks and access reviews |
| Detect | Operations | Redacted alert and delivery record |
| Respond | Incident lead | HS-01 rotation records, HS-02 classification and provider correspondence |
| Recover | Operations | Isolated restore exercise, reconciliation and recovery objectives |

## Secure development practices

Use [NIST SSDF 1.1, SP 800-218](https://csrc.nist.gov/pubs/sp/800/218/final) as the development reference.

| Practice | Current application | Next evidence |
|---|---|---|
| PO.4 Security criteria | E1–E5 define repeatable checks. | Approved merge policy |
| PS.1 Code protection | E6 limits permissions and disables persistent checkout credentials. | Repository access review |
| PW.4 Component reuse | E5 checks integrity metadata. | Component approval and update records |
| PW.8 Testing | E1–E5 run locally. | CI result linked to a reviewed commit |
| PW.9 Secure defaults | E1 and E3 cover seed and response defaults. | Effective staging configuration |
| RV.2 Remediation | HS-01 and HS-02 have closure criteria. | Dated decisions and independent retest |
| RV.3 Root cause analysis | Historical exposure informed ignore rules and tests. | Incident review and prevention owners |

Keep sensitive evidence in restricted incident storage. Before release approval, obtain the outstanding incident decisions and QA records for API permissions and payment integrity.
