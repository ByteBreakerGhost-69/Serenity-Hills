# 12 — Security, Privacy & Form Handling

## 1. Data minimization

Collect only information needed to respond to an inquiry. Do not collect identity documents, payment information, exact home address, or sensitive personal details in the public inquiry form.

## 2. Form security

If a backend is connected:
- Validate server-side and client-side.
- Sanitize/escape text before rendering.
- Add rate limiting and spam protection appropriate to the provider.
- Use CSRF protections when relevant to the chosen architecture.
- Do not trust client-side validation alone.
- Keep API keys and mail credentials server-side.
- Limit message length and accepted field formats.
- Log only what is necessary; avoid writing message bodies to public logs.

## 3. Environment variables

Provide `.env.example` with variable names, descriptions, and safe placeholder values. Never include production API keys, private URLs, or tokens in the repository or ZIP.

## 4. Privacy disclosure

A real deployment should include a concise privacy notice that explains:
- what data is collected;
- why it is collected;
- who receives it;
- how long it is retained;
- how a visitor can request access/correction/deletion where applicable;
- any analytics or cookies used.

The owner/legal reviewer must approve actual privacy terms and local compliance. Claude must not fabricate legal approval.

## 5. Analytics

Do not install tracking by default. If requested, use consent-aware analytics and avoid personally identifiable event payloads. Do not transmit free-form inquiry messages to analytics.

## 6. External services

Before using email, CRM, map, CMS, analytics, or hosting services, get owner approval, inspect pricing/terms, and document which data is sent. Do not create external accounts or deploy without explicit approval.

## 7. Operational security

- Keep dependencies updated through deliberate review.
- Audit exposed routes and server actions.
- Avoid leaking internal errors to visitors.
- Use HTTPS in production.
- Apply appropriate security headers and content security policy after validating the app's asset needs.
- Review uploaded content and file types if a future admin upload feature exists.
