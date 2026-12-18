# Deploy HouseSea on Vercel

## Configure production

1. Import the repository as a Next.js project from the repository root. Select the production branch and use the build script in `package.json`.
2. In Project Settings → Environment Variables, use `.env.example` as a checklist. Supply values from the relevant provider. Keep production credentials separate from preview and development.
3. Configure PostgreSQL with a pooled `DATABASE_URL` and a direct `DIRECT_URL`. Review schema changes and back up production before applying them.
4. Set `NEXTAUTH_URL` to the canonical HTTPS origin. Generate a unique `NEXTAUTH_SECRET` with a cryptographically secure generator. Only publish values specifically intended for browser use through `NEXT_PUBLIC_*`.
5. Configure SMTP, Supabase, Gemini and payment credentials for enabled features. Check provider callback URLs when changing domains.
6. Redeploy after changing environment variables. Check the home page, sign-in, email delivery and redirects with a dedicated test account.

## Local demo data

Copy `.env.example` to `.env` locally. Use a disposable PostgreSQL database on localhost. **Seeding deletes existing records.** Set the test passwords to distinct random values, enable `ALLOW_LOCAL_SEED=true` only for the seed run and run `npx prisma db seed`. Demo addresses use the reserved example.invalid domain and cannot receive mail. Never seed production.

## Handling exposed credentials

Revoke exposed credentials at the provider, update dependent environments and redeploy. Check access logs and invalidate affected sessions. Keep database exports, local configuration and password maintenance scripts outside Git. Review staged changes before pushing.
