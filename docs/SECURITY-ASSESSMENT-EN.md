# HouseSea Security Assessment Report

**Public summary • 18 December 2026 • Assessment HS-2026-12**

| Item | Scope |
|---|---|
| Application | HouseSea, a rental property management platform for landlords, tenants and administrators |
| Repository | HVietHub/Motel-Manager-Platform, main branch, revision `e8766bc` |
| Framework | [OWASP Top 10:2025](https://top10.owasp.org/2025/) |
| Method | Repository evidence review, incident follow-up and isolated defensive tests |
| Decision | **Keep the credential exposure incident open** until rotation and data classification are documented |

**Follow-up** — The [multi-framework verification plan](SECURITY-CONTROLS-EN.md) covers 14 tests based on revision 5b2d0b8. The eight tests below describe the earlier baseline.

## 1. Executive summary

HouseSea previously published credentials and a database snapshot in a public Git repository. The team rewrote all three published branches and removed the sensitive files from their current histories. A subsequent GitHub API check still returned metadata for an old commit when supplied with its identifier. This establishes residual visibility of commit metadata. It does not establish who downloaded the files or whether anyone used the credentials.

**The most urgent action is to verify revocation of every exposed credential.** Some historical values matched local configuration. The assessment could not establish whether production used those same values. A second priority is to establish whether the five account records in the historical database represented real people.

All eight local regression tests passed. They cover repository hygiene, a password helper and safeguards around destructive demo seeding. They provide no assurance about tenant isolation, live sessions or payment processing. This assessment cannot support a production security sign-off.

## 2. Scope and evidence

The review used the [prior incident record](SECURITY-WRITEUP.vi.md), the current Git index, the npm lockfile and the [local regression suite](../tests/security.test.cjs). The reviewed seed script, password helper, lockfile, ignore rules and environment template matched the baseline revision. The working directory also contained a local package manifest change and a test suite outside the original baseline. Reproduction requires the accompanying test file.

The repository contains 49 tracked API route files. The count describes application size only. No route-by-route assessment, live penetration test, authenticated user exercise, database query against production or payment transaction was performed. No provider audit logs were available for this review.

Priorities below reflect potential business harm and urgency. They are qualitative incident triage decisions. No CVSS scores or exploitation claims are assigned.

## 3. Findings and closure criteria

### HS-01 — Credentials published in repository history

**Urgent · Open · A02, A04, A07**

**Evidence.** Earlier review identified PostgreSQL connection details, a NextAuth secret, Supabase credentials and SMTP authentication material in historical configuration or deployment documentation. Some values matched local settings. Demo account passwords were also embedded in seed code. Production equivalence remains unknown.

**Potential impact.** Depending on validity and permissions, exposed credentials could permit unauthorized database access, abuse of email services or loss of confidence in session integrity. No unauthorized activity has been confirmed.

**Containment.** The team rewrote the three branches, replaced deployment examples and moved seed passwords into environment variables. Tests T01 and T02 verify selected preventive controls. Neither establishes revocation.

**Close when** the service owner records a revocation or documented non-secret determination for each item, updates affected environments, verifies legitimate service operation, addresses previously issued sessions and resets any active demo accounts that used published passwords. Retain provider event IDs and timestamps without recording replacement secrets. Review available provider logs for the exposure period and record any gaps in retention.

### HS-02 — Database snapshot published in Git

**High · Open · A02**

**Evidence.** A historical SQLite snapshot contained five user records, one contract and one invoice. A separate test database contained zero user records. The origin of the populated records remains unknown.

**Potential impact.** If the records describe real users, copies may disclose personal or rental information. Credential rotation cannot withdraw copies already obtained.

**Close when** the data owner documents whether records were synthetic, identifies affected data classes, records the incident response decision and tracks residual copies. A GitHub Support request was drafted. Submission and removal remain unconfirmed. Follow [GitHub’s sensitive-data removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) and coordinate clean checkouts with collaborators.

### HS-03 — Developer workstation paths in generated files

**Low · Remediated in rewritten branches · A02**

**Evidence.** Generated Prisma artifacts contained a developer-specific Windows path. The earlier cleanup removed generated dependencies from the published history. The post-cleanup scan did not find the previously identified pattern.

**Impact and follow-up.** The path disclosed local environment details. It does not demonstrate workstation compromise. Keep generated dependencies outside version control and review staged file lists before publication. Historical copies remain subject to the limitations described in HS-02.

## 4. OWASP Top 10 coverage

The [OWASP Top 10:2025](https://top10.owasp.org/2025/) provides the classification below. Multiple rows may refer to the same incident. A category without evidence remains unassessed. Mapping a finding to a category does not establish a separate vulnerability.

| ID and category | Evidence and limits | Acceptance criterion for the next review |
|---|---|---|
| A01 Broken Access Control | Unassessed. No authenticated role tests. | A documented role matrix and synthetic fixtures demonstrate that each landlord and tenant can access only authorized records. |
| A02 Security Misconfiguration | Confirmed historical exposure, HS-01 through HS-03. T01–T02 passed locally. | Close the exposure findings and verify separate production and preview configuration inventories. |
| A03 Software Supply Chain Failures | Limited evidence. All 983 npm registry entries counted in the lockfile carry SHA-512 integrity metadata. Advisory and provenance reviews remain outstanding. | Retain results of a clean locked install, dependency review and disposition of outstanding advisories. |
| A04 Cryptographic Failures | HS-01 concerns secret custody. No cryptographic implementation assessment. | Record key replacement, retirement and session handling decisions for every affected environment. |
| A05 Injection | Unassessed. No runtime input or query evaluation. | Document validation and parameter binding for representative data flows, supported by isolated tests with synthetic inputs. |
| A06 Insecure Design | T04–T08 demonstrate safeguards around destructive seeding only. | Document trust boundaries for tenant records, billing and administrative workflows, with an owner for each control. |
| A07 Authentication Failures | HS-01 and T03. Local password validation passed. End-to-end authentication remains unverified. | Verify account recovery, session expiry and invalidation with test identities in an isolated environment. |
| A08 Software or Data Integrity Failures | Unassessed for application events and deployment approvals. | Demonstrate that only verified payment events can change invoice state and that duplicate events produce one business outcome. |
| A09 Security Logging and Alerting Failures | Unassessed. Provider logs were unavailable for review. | Show a redacted audit event, alert delivery and a documented responder for security-sensitive changes. |
| A10 Mishandling of Exceptional Conditions | T04–T08 confirm early termination for five seed conditions. No general API failure review. | Simulated dependency failures leave billing records consistent and produce safe user messages and useful internal diagnostics. |

## 5. Reproducible test evidence

From the repository root with Node.js, Git and the project TypeScript dependency installed, run the following command.

```sh
node --test tests/security.test.cjs
```

**Observed result** — 8 passed, 0 failed, 0 skipped. The suite supplied a fake Prisma client and synthetic inputs. It did not connect to a database.

| Test | Observed result | Outcome |
|---|---|---|
| T01 | Five private paths were ignored and absent from the Git index. | Pass |
| T02 | The indexed environment template contained only empty values or approved defaults. | Pass |
| T03 | The helper rejected six invalid examples and accepted one example meeting its documented rules. | Pass |
| T04 | Without explicit consent, the seed script stopped before data operations. | Pass |
| T05 | In production mode, the script stopped before data operations. | Pass |
| T06 | With the Vercel flag set, the script stopped before data operations. | Pass |
| T07 | With a synthetic remote database host, the script stopped before data operations. | Pass |
| T08 | With the first required password absent, the script stopped before data operations. | Pass |

The lockfile check was separate from the eight tests. It counted entries in `package-lock.json` version 3 whose resolved URL began with `https://registry.npmjs.org/` and whose integrity field began with `sha512-`. This checks metadata presence only. It does not verify downloaded package contents.

Test suite SHA-256 fingerprint

```text
89755EA08DA4CDA81BC6D5C4A53786A3FAAEAAA556AA1D17C80C1BE2569C0DA1
```

## 6. Recommended action plan

| Priority | Proposed owner | Deliverable |
|---|---|---|
| Immediately | Service owners | Credential inventory, revocation evidence, updated deployments and session review for HS-01 |
| Within one business day | Data owner | Record classification and documented follow-up on residual GitHub data for HS-02 |
| Before the next release | Engineering and QA | Automated regression suite in CI, role matrix, synthetic test accounts and payment integrity evidence |
| At the next assessment | Security reviewer | Reassess open findings against closure criteria and document untested areas, exceptions and residual risk |

These are proposed milestones. The owners have not confirmed completion. Keep any evidence containing account details, provider logs or historical object identifiers in restricted incident records.
