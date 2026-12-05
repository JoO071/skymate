# SkyMate API contract inspection

Source: https://skymate-api.runasp.net/swagger/index.html and its linked OpenAPI JSON, retrieved December 4, 2026.

## Confirmed
- 40 operations; application endpoints use Bearer authentication.
- Account registration/login, Google ID token login/linking, email verification/change confirmation, password recovery/change, rotating refresh sessions, logout/current-all and permanent account deletion.
- Owner-bound profile, E.164 phone number and general preference CRUD.
- Owner-bound trip listing and detail reads only; no trip create/update/delete operations are advertised.
- General or trip-associated conversations, message generation/persistence, deletion and assistant helpfulness feedback.
- Administrator knowledge-base CRUD, soft deletion and seed-defaults; administrator anonymized training-data export.
- Trip responses advertise id, destination, budget, currency, daysNumber, travellersCount, startDate and pace.

## Boundaries
- Public documentation is not database schema, account exports, provider implementation or proof of a working authenticated request.
- Current Cloud sessions cannot authenticate to this unrelated issuer. Never forward current tokens, passwords, private trip data or account details to it.
- Keep existing accounts and conversations unchanged. Identity migration needs original IDs, verified emails, profile/ownership exports and a server-controlled identity map.
- Provider internals, schedules, webhooks, object storage and existing records still require source/export inspection.
- No login, record mutation, live assistant request or external credential was used in this inspection.

## Next concrete action
Supply backend source and JSON/CSV exports of users/profiles and application records, without credential fields. The advertised API has no account/data bulk export; the training export is not an identity migration export. Implement missing capabilities in Cloud once their ownership contracts and original data are available.