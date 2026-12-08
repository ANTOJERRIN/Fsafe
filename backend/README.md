# Flask migration (in progress)

The existing `npm run dev` Express server remains the active backend. The Flask service is an isolated initial slice, not a drop-in replacement: only health and preliminary rule-based SMS endpoints are implemented. The SMS rules differ from Express and Gemini is not connected. Email, internship, quiz, database persistence, sign-in UI, rate limiting, and an edge WAF remain to be implemented.

Install Python dependencies with `python -m pip install -r backend/requirements-dev.txt` and run `python -m pytest backend/tests -q`. Start locally with `python -m backend.app` on port 5000. Do not route production traffic to this unfinished service.

The unused `require_user` helper checks Supabase asymmetric JWTs against the project JWKS; it must be integrated with protected endpoints and tested against the project's signing configuration before use. Configure `SUPABASE_URL` via the environment; no service-role key belongs in the browser. The helper does not check immediate session revocation.
