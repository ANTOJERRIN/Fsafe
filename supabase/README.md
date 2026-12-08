# Supabase integration

The app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local`. Never put a secret or service-role key in a Vite variable. Restart the development server after changing these values.

The account panel supports email/password sign-up, sign-in, sign-out, resending signup confirmations and password recovery. Keep Confirm email enabled in Supabase Auth. Signup confirmation emails verify new accounts; password sign-in does not send a new confirmation each time. Add each app origin and path used for confirmation or recovery to the Supabase Auth redirect URL allow list and set the production Site URL. Both kinds of email links return to the app page where requested. Supabase sends these emails; configure its SMTP settings for production delivery.

When signed in, the app saves analysis summaries, quiz scores and editable university numbers using the authenticated user's session. National numbers remain part of the built-in directory. Cloud data is never copied into guest browser storage. Contact edits display success only after saving; a partial failure can be retried. Contacts are loaded when signing in or reloading the app, rather than updated in realtime across open tabs.

Use **Import local history** on the signed-in dashboard to upload this browser's non-demo checks and quiz scores. Imports preserve timestamps, exclude private message text and use stable per-account IDs so retries do not create duplicates. Existing browser copies are retained. Cloud history stores only the module, risk level, timestamp and a generic summary. Guest contacts stay local and are not automatically imported.

Before live use, review `schema-template.sql` and run it once in the intended Supabase project's SQL editor if the matching tables do not already exist. This template is not an automatically applied migration; existing tables or policies need a tailored migration. Verify RLS with two accounts and an unauthenticated client before production. Configure email authentication and the site/redirect URLs in Supabase Auth.

The connected project's existing tables match this template. A rolled-back database test verified owner reads, cross-account read isolation, blocked cross-account contact updates/history deletes/quiz inserts, and anonymous read restrictions. No test accounts or records were retained. Run import tests with `node --import tsx --test src/lib/historyImport.test.ts`, plus `npm run lint` and `npm run build`. Email delivery and redirect behavior still need testing with a real mailbox and allowed URL.

The separate Flask service is incomplete; the existing app still uses Express for analysis. A WAF and production deployment have not been configured.
