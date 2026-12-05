# Translation, backend and image review

## Translation
- Inspected all translation archive entries; the mobile hybrid service uses ML Kit off-web followed by the unofficial GoogleTranslator endpoint online. No translation endpoint exists in the supplied SkyMate OpenAPI.
- Both unofficial Google hosts returned HTTP 302 bot challenges during the check. The web app therefore uses its existing protected AI service for online text translation, not Google or the SkyMate backend. This is a deliberate provider difference, not exact native parity.
- A signed-in test user translated “أريد حجز غرفة لليلتين بالقرب من محطة القطار” to “I would like to book a room for two nights near the train station.” The result appeared in history. Offline “شكرا” returned “Thank you”.
- Text/voice input, speech output, history and phrase saving remain available. No OCR route or image upload was added. Native offline model downloads remain unavailable.

## External SkyMate backend
- Separate login calls the requested HTTPS issuer, then holds its access token in a same-origin HttpOnly, SameSite Strict cookie. Passwords and refresh tokens are not persisted; cookie lifetime never exceeds the access token lifetime.
- Implemented profile/trip/conversation reads, new conversations, and message send/readback against the verified OpenAPI shapes. All requests stay server-side; Cloud account tokens never reach the external issuer.
- A real invalid-login request reached the backend and returned the expected rejection. No authorized external test account was supplied, so successful profile/trip/chat readback remains unverified. Existing Cloud AI/planner/community accounts remain unchanged.

## Images
- Visually reviewed contact sheets covering 200 catalog previews and 93 alternative images. Matched the uploaded originals against the already-hosted optimized assets by pixel similarity (298 matches), avoiding unnecessary uploads.
- The primary archive itself contains wrong images: a houseboat for Munnar, pyramids for Luxor/Karnak/museum, food for camel riding, city views for waterfall entries, and generic meals for Egyptian dishes.
- An explicit visual allowlist selects reviewed subject-specific alternatives. Unknown images render the existing empty-photo state rather than mislabeled stock imagery. Regeneration applies the review so future imports cannot silently restore wrong photos.
- Corrected Luxor/Karnak, Kyoto, Munnar, Thiruvananthapuram and other alternative associations; removed unsupported camel ride, Sphinx, Koshari and other mismatched photos. Moved the Grand Egyptian Museum into Giza without changing its stable ID. Karnak description now mentions the ram-headed sphinx avenue visible in its photo.
- Automated checks protect these concrete associations. Runtime checks at 360, 662 and 1440 px show Karnak's photo loaded and the camel ride has no unrelated image. A pre-existing journey animation overflow was identified and clipped at its containing path.