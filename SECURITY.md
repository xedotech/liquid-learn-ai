# Security Policy

## Supported Versions

Security updates are applied to the `main` branch.

## Reporting a Vulnerability

Please do not open public GitHub issues for suspected security vulnerabilities.

Report vulnerabilities privately to the repository maintainer via GitHub Private Vulnerability Reporting or email at `Oviezibe.official@gmail.com` with:

- A description of the vulnerability and potential impact
- Steps or a minimal proof of concept to reproduce the issue
- Suggested remediation if available

## Security Controls in This Repository

- **Environment-based configuration**: Supabase URLs, anon keys, and AI provider keys are loaded strictly from environment variables (see `.env.example`).
- **Fail-closed Edge Function CORS**: `supabase/functions/generate-course` checks `ALLOWED_ORIGIN` / `ALLOWED_ORIGINS`, emits `Vary: Origin`, and omits wildcard `Access-Control-Allow-Origin: *`.
- **Authenticated Edge Function requests**: Course generation requires a valid Bearer JWT verified through `supabase.auth.getUser(token)`.
- **Bounded request validation**: Input payloads enforce length, content-type, difficulty (`1..5`), and module count (`1..10`) limits prior to AI calls.
