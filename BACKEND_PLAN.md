# SafeCampus AI backend implementation plan

## Target architecture

React/Vite frontend → Flask API on Render → Gemini for analysis and Supabase for authentication and PostgreSQL. Supabase Auth supplies sessions; Flask verifies access tokens for protected API calls. Supabase stores user-owned history, quiz attempts and contacts. Use a web application firewall (WAF) at the edge plus application-level controls. Retain Express until the Flask replacement passes contract tests.

The existing Express API provides SMS, email, internship and quiz routes, Gemini processing and deterministic fallbacks. The dashboard currently uses localStorage. The Flask work is a migration of these existing features.

## 1. Foundation and dependencies

- Create a Python backend with an application factory, route blueprints, configuration, services, validation and tests. Pin direct and transitive Python dependencies in a reproducible lock file. Use Flask, Gunicorn, a validation library, the Google Gen AI Python SDK and a supported JWT verification library. Use the Supabase Python client where needed and the Supabase JavaScript client in React for authentication; pin its version and commit the npm lockfile.
- Define an example environment file with placeholders for the Supabase project URL and publishable key, Gemini key and model, and deployment settings. Keep secrets in Render environment settings. Never expose Supabase secret or service-role keys in the frontend. Ordinary user access should not require a privileged key.
- Preserve existing relative `/api` paths and response shapes, including `analysisSource` and fallback notices. Proxy `/api` from Vite to Flask in development. In production, use a Render static frontend and Flask web service with same-origin routing where supported; otherwise configure explicit CORS for the frontend origin and document the API URL.

## 2. Flask processing migration

- Port SMS, email and internship heuristics, curated quizzes and Gemini calls to Python. Preserve uncertainty messages and never fetch submitted links. Compare the old and new implementations using representative examples.
- Validate request types, required fields, sizes, enumerations and integer quiz counts. Return consistent JSON errors for invalid bodies, oversized requests and unknown API routes. Validate model output, enforce provider timeouts and return a clearly labeled deterministic fallback when needed.
- Fix the quiz mismatch: the UI offers 5 or 8 questions, but each fallback category currently has five. Provide enough suitable questions or clearly report the actual count and available difficulty.
- Test every endpoint, input boundaries, model failures and response compatibility before switching traffic.

**Acceptance:** Existing analysis and quiz screens work against Flask with and without Gemini; fallbacks are labeled and credentials never reach the browser.

## 3. Supabase authentication and database

- Implement sign-up, sign-in, sign-out, session refresh and account recovery with Supabase Auth. Flask verifies access-token signature, allowed algorithm, issuer, audience and expiry using the supported signing-key method. Never trust an unverified token or a client-supplied user ID. Define handling for expired and revoked sessions.
- Create version-controlled database migrations for user-owned `activities`, `quiz_attempts` and `emergency_contacts`. Store minimal summaries and scores; do not persist submitted messages or offers by default. Define retention, backups and account deletion before release.
- Enable row-level security on exposed tables and enforce ownership for select, insert, update and delete, including update checks before and after changes. Restrict grants and test as two users and an unauthenticated user. Forward the user's access token when relying on RLS; privileged service keys bypass RLS and require a separately justified, tightly controlled administrative path.
- Add authenticated Flask endpoints for history, attempts and contacts, with pagination and input limits. Preserve browser-local records until the user explicitly chooses to import them; exclude demo records and prevent duplicate imports. Personal versus centrally managed contacts remains a product decision.

**Acceptance:** Each account can access only its own records, unauthorized requests are rejected, and migration does not silently lose local history.

## 4. Security and firewall

- Render provides platform DDoS protection, but this alone is not an application WAF. Evaluate a dedicated edge WAF such as Cloudflare for managed rules, bot protection and rate limits. Confirm custom-domain requirements, costs, compatibility and direct-origin bypass prevention before treating it as enforced protection. Direct Supabase Auth and Data API traffic also needs its own controls.
- Add request-size limits, rate limits by user and client IP, AI concurrency and cost caps, security headers and explicit CORS if cross-origin. Use a shared rate-limit store across workers or instances. Trust forwarded headers only from the verified proxy chain. Protect cookie-based authentication against CSRF if cookies are introduced.
- Do not log request bodies, credentials, tokens, prompts or sensitive user data. Log request IDs, statuses, latency and categorized fallback reasons. Restrict and rotate secrets, scan dependencies, explain what is sent to the AI provider and verify its retention settings.
- Test unauthorized and cross-user access, injection, oversized requests, malformed JSON, rate limits and bypass paths. A WAF cannot guarantee security.

## 5. Render deployment and verification

- Deploy a Python web service with a pinned Python version, locked dependencies, Gunicorn binding to `0.0.0.0:$PORT`, and a lightweight `/api/health` check. Select frontend routing explicitly and verify routing and CORS on Render. Consider a version-controlled Render Blueprint after the service layout is settled.
- Configure Supabase URLs, the publishable key and server secrets in appropriate environment scopes. Use separate development and production projects and restrict authentication redirect URLs. Keep production credentials out of Git and client builds.
- Run unit, API, RLS and cross-user authorization tests; build React; then smoke-test sign-in, all analysis flows, fallback, history, contacts and logout in staging. Test with and without the AI provider, verify WAF routing and direct-origin exposure, and document rollback.

## Decisions before deployment

1. Which sign-in methods should be available, and can visitors use analyzers without an account?
2. Should emergency contacts be personal, centrally managed by a campus administrator, or both?
3. Is a custom domain and separate WAF service acceptable, including any associated cost?
4. What retention and deletion rules apply, and should users opt in to saved history?

References: [Supabase JWT guidance](https://supabase.com/docs/guides/auth/jwts), [Render Flask deployment](https://render.com/docs/deploy-flask), [Render DDoS protection](https://render.com/docs/ddos-protection).
