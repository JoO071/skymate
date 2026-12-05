# SkyMate reference comparison

## Checked
- Public reference: https://skymate-taupe.vercel.app/
- GitHub API lookup for the exact supplied repository: HTTP 404.
- Supplied Flutter README and pubspec: documentation and dependencies only, not screen implementation.
- Reference login, signup, password-recovery entry, English/Arabic selection and verification-code screen.
- Direct reference paths `/home`, `/explore`, `/trips`, `/profile` all render the same sign-in screen while signed out.

## Confirmed addition
English/Arabic selection for current sign-in, signup, signed-in account confirmation and password recovery. Direction, field labels, validation and supported error messages change together. The preference persists locally without deleting trips, saved places or profile data. Other app pages remain English; this is not full-site localization.

## Already present and retained
Email sign-in, account creation, Google sign-in and password recovery. The current app also keeps its working Lovable sign-in and Cloud accounts. The reference explicitly labels its accounts as a local demonstration, so those were not copied over the real account system.

## Not fully verified
The reference verification screen requires an email code. No real inbox or verified reference account was supplied; private sections were not accessed. Current email confirmation remains the existing secure Cloud flow, rather than a fake local code screen.

The received lib.zip was inspected safely and extracted only under /tmp. Actual source confirms the screens and API client, rather than relying on the README. The archive contains Flutter UI and a client, not external server implementation or exported accounts. The client uses an external HTTPS account/chat API, read-only trips, profile/preferences/phone/security endpoints, conversation feedback and admin knowledge-base endpoints. Existing Cloud users must not be silently associated with external identities or handed to a different account system.

Source inspection corrects the older README translation description: `HybridTranslationService` tries native ML Kit models, then the `translator` package online. The image screen explicitly refuses OCR on web. The browser app retains its established demo-only translation boundary; no browser keys or undocumented online translation calls were copied.

## Added from verified Flutter source
- `/bucket`: saved destinations and places, country/region filtering, hide visited, food wishes and trip links; destination save controls use the existing saved IDs.
- `/seasons`: 12-month destination discovery and catalog-derived climate guidance.
- `/phrasebook`: categorized manual phrases, language, add/edit/delete, search, speech and copy controls; translator results can be saved here.
- `/conversation`: two-way translation through the existing demo service with browser speech controls and cleanup.
- `/my-places`: personal-place list/search and stable-ID edit/delete, preserving linked data on edit and cleaning records/photos on confirmed deletion.
- `/analytics`: region/category/month activity and the existing 14 computed achievements.
- All new sections are available from home shortcuts and the floating all-sections menu.

## Remaining concrete actions
- Received assets.zip/data.zip and imported every unique entity from the 419-row public snapshot: the merged guide now has 19 countries, 258 destinations, 346 places and 31 dishes. Uploaded 298 JPEG previews as 228 deduplicated WebP assets (18.47 MB input to 8.24 MB total compressed media). Missing images, prices, ratings and seasons remain explicitly unavailable, not fabricated. Supplementary remote gallery records remain in the uploaded source but are not an added gallery UI.
- Supply external backend implementation and sanitized user/application exports before identity-preserving transfer of external accounts, profiles, preferences, phone/security actions, trip-linked conversations, feedback and administrator knowledge-base data. Existing accounts and chat remain working in Cloud; these external records are not synchronized.
- Native on-device ML Kit and native OCR need a web-compatible replacement; full live translation remains pending a secure supported provider. No full translation parity is claimed.
- Detailed Flutter-only link/reel fields, multi-country membership of transnational places, multiple-category places, native media controls and external-auth code screens are not reproduced exactly; keep these visible in the parity ledger rather than calling migration complete.

## Verification
- All 40 current tests passed, including phrasebook validation/update/delete and personal-place identity and deletion rules.
- Browser checks at 360, 579 and 1440px: Arabic login/signup/recovery, validation, password visibility, persisted selection, switch back to English, no horizontal overflow and no runtime errors.
- New-flow browser checks at 360, 579 and 1440px: phrase create/read/edit/delete and reload, destination save/reload/remove, January/July filters, bidirectional demo translation, personal-place create/edit/reload/delete, analytics and all-sections navigation. Speech controls were checked for availability handling; actual microphone/speaker hardware was not verified.
- No publish or database changes performed.
- Uploaded catalog: 47 tests pass. Browser verification at 419/1440px covers country filters, Arabic search, guide source links, destination save/reload/remove, trip create/reload/delete, missing-price labels and actual CDN image loads. Food verification at 360/1440px covers the additional Egyptian dish image, wanted/reload/remove and photo attribution. No overflow or runtime errors in the final checks.
- Swagger endpoint and linked OpenAPI JSON inspected: 40 operations; no credentials, private data, authentication requests or mutations sent to the external service. Backend implementation and account/application exports remain required for secure parity; API documentation alone cannot unify identities.