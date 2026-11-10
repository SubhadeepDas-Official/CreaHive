# SETUP.md: how to use these files (Creahive)

## 1. Install
1. Create the Next.js project (`npx create-next-app@latest`, TypeScript + Tailwind + App Router) and open it in Cursor.
2. Copy this folder's contents into the project root so you have:
   ```
   .cursor/rules/00-core.mdc ... 60-code-quality.mdc
   docs/PRODUCT.md ARCHITECTURE.md SCHEMA.md SECURITY.md ORDER_WORKFLOW.md CODEBASE_GUIDE.md ROADMAP.md DEVELOPMENT_LOG.md
   ```
3. Cursor Settings → Rules: confirm the project rules are detected. `00`, `10`, `40`, `50`, `60` apply always; `20` and `30` apply when you work on matching files (or `@`-mention them).
4. Add to `.gitignore`: `.env*` except `.env.example`.
5. Create two Supabase projects (dev and prod). Use dev keys in `.env.local`.

## 2. First prompt (new chat)
> Read `@docs/PRODUCT.md`, `@docs/ARCHITECTURE.md`, `@docs/CODEBASE_GUIDE.md`, and `@docs/ROADMAP.md`, plus all rules. We are starting Phase 1. Don't write code yet. Propose a step-by-step plan for the Phase 1 foundation (project config, Supabase clients, middleware, security headers) with the files you'll create and any dependencies you need. Wait for my approval.

## 3. Working habits
- One roadmap item per chat. Start each with: "Read the rules and `@docs/...`. Task: <item>. Plan first."
- Ask Cursor to run the security self-review at the end of any feature touching data, auth, payments or storage.
- Use a stronger model for schema, RLS, payments, auth. Review those diffs line by line.
- Commit after every working feature; confirm `DEVELOPMENT_LOG.md` was updated in the same commit.
- Treat `SCHEMA.md` SQL as a reviewed reference, not copy-paste gospel: have Cursor split it into migrations, then test RLS as different users before moving on.

## 4. Things Cursor can't do for you
- Rotate leaked keys, set Supabase dashboard auth settings (leaked-password protection, email verification, MFA), configure Vercel env vars
- Legal documents and tax/GST/TDS decisions (use a CA/lawyer)
- Verify real-world UPI payments

## 5. Rule-file caveat
Cursor's rule format and settings UI change between versions. If `.mdc` rules aren't detected, check Cursor's current docs, or paste the contents into a single `.cursorrules` file as a fallback.
