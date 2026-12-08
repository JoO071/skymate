# SkyMate backend integration

The SkyMate service is maintained in
[RehamMohamed512/SkyMate](https://github.com/RehamMohamed512/SkyMate). This
folder documents its contract and deployment checks for Travel Explorer; it
does not duplicate the backend source or contain credentials.

## Deployment status

Swagger: `http://skymate-api.runasp.net/swagger/index.html`

The live OpenAPI document identified the service as **SkyMate API v1**. The
Swagger document loaded successfully, and unauthenticated `GET` requests to
`/api/v1/auth/me`, `/api/v1/trips`, `/api/v1/users/me`, and
`/api/v1/conversations` returned `401 Unauthorized`, as expected for protected
routes. The Swagger JSON is served over HTTP. A no-credentials HTTP probe to the API
host responded without redirecting to HTTPS; an HTTPS request to the same host
failed during TLS negotiation.

No registration, login, account mutation, or chat-generation request was sent
during these checks: they need real account data and could create or alter
server-side records. Do not use real accounts or send private chat content to
this HTTP-only host. The Android debug build permits cleartext only to this
SkyMate domain, and the API client also requires an explicit debug-only opt-in.
Release builds continue to reject cleartext traffic.

For temporary, unauthenticated HTTP checks on the connected Android device:

```powershell
flutter run --debug `
  --dart-define=SKYMATE_API_BASE_URL=http://skymate-api.runasp.net `
  --dart-define=ALLOW_SKYMATE_HTTP_FOR_TESTING=true
```

Enable and verify HTTPS on the API deployment before using real accounts.

## App client coverage

`lib/features/backend/skymate_api_client.dart` implements the routes published
by Swagger:

- **Authentication and account:** register, password/Google sign-in, Google
  linking, email confirmation/change, resend confirmation, password reset and
  change, token refresh/rotation, logout/logout-all, account deletion, and
  authenticated account details.
- **Trips:** list and read the authenticated user's trips. The published API
  does not provide trip creation, update, or deletion.
- **Profile and preferences:** get/update profile, set/remove phone, and
  list/create/update/delete preferences.
- **Conversations:** list/filter, create, read, list messages, send a message,
  and delete a conversation. The floating assistant uses the same SkyMate
  session as the account screen, loads the user's latest general conversation,
  and keeps its history on the account's server. Signing out clears the local
  conversation pointer; signing into another account loads that account's own
  history.
- **Administrator knowledge base:** list/read/create/update/deactivate entries
  and seed defaults. These methods require an administrator token; no admin UI
  is included in the mobile app.

Access and refresh tokens are stored using `flutter_secure_storage`; refresh
tokens are rotated and used to renew an expired access token once before a
protected request is retried. API errors are surfaced to callers. SkyMate does
not currently synchronize Travel Explorer's local Hive journal, local trips,
photos, or destination catalog.

The chatbot can optionally attach one selected local trip to a message. The
destination, dates, traveler count, daily budget, and planned activity names
are included in the message content and therefore stored in that conversation.
Travel notes, profile fields, and photos are not included. The local Gemini
debug proxy remains device-only and does not use account login or cloud history.
Google's consumer Gemini app login/subscription cannot be shared with a third
party app; the model credential remains configured on the SkyMate server.

## Gemini key handling

The SkyMate backend already sends assistant conversations to Gemini and reads
the credential from `AssistantAi:ApiKey`. For local backend development, keep
the key in .NET User Secrets; for the deployed API, set the hosting environment
variable `AssistantAi__ApiKey`. Never add the key to this Flutter app, an
`appsettings*.json` file, or source control. This project's `backend` folder
contains documentation only, so adding a local file here would not configure
the hosted SkyMate service. The chat app sends its message and SkyMate session
token to the backend; the backend owns the Gemini credential.

The current SkyMate API does not expose a translation endpoint. The app's
translator uses on-device translation with an online fallback and does not
accept a Gemini key on the device. The local proxy described below is for chat
testing only; it does not change the translator.

## Temporary local Gemini chat test

`backend/local-gemini-proxy` is a small .NET 8 proxy for testing Gemini chat
without calling SkyMate. It listens only on `127.0.0.1:5080`, prompts for a
masked key in the terminal, and forwards chat requests to Gemini using the
`x-goog-api-key` header with the `gemini-flash-latest` model. It does not save the
key to a project file. Revoke the key previously shared in chat and use a
newly rotated key at that prompt.

In one PowerShell terminal, start the proxy:

```powershell
.\backend\local-gemini-proxy\start-local.cmd
```

In another terminal, reverse the connected Android device's port and run the
app in local mode:

```powershell
$adb = Join-Path $env:LOCALAPPDATA 'Android\Sdk\platform-tools\adb.exe'
& $adb reverse tcp:5080 tcp:5080
flutter run --debug -d ATSYVB5C18011666 `
  --dart-define=LOCAL_GEMINI_PROXY_URL=http://localhost:5080
```

Only a Debug build accepts this exact loopback URL. Android's debug network
configuration permits cleartext to `localhost` for this temporary connection;
the release configuration is unchanged. Chat text is sent from the local proxy
to Google Gemini when you submit it. Do not send sensitive information while
testing. The app does not receive or store the Gemini API key.

## Google sign-in setup

The login screen obtains a Google ID token on Android and exchanges it through
SkyMate's `POST /api/v1/auth/google` endpoint. Configure an Android OAuth
client in Google Cloud for application ID
`com.travelexplorer.travel_explorer` and the app's signing SHA-1, plus a Web
application OAuth client. Flutter defaults to the public client ID for the
deployed SkyMate API. To use another backend, pass its Web client ID at build time:

```powershell
flutter run --debug `
  --dart-define=GOOGLE_SERVER_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
```

For the debug signing SHA-1, run `.\gradlew signingReport` from the `android`
directory. Add the release signing SHA-1 before publishing. The client ID is
public configuration, not a client secret; do not put OAuth client secrets in
the app. Google sign-in is currently configured for Android. iOS requires its
own OAuth client and URL-scheme setup. Facebook sign-in is not shown because
the published SkyMate API does not currently document a Facebook auth endpoint.

## Safe connection setup

The app's default API origin is `https://skymate-api.runasp.net`. The API origin
must not include `/swagger`, `/api/v1`, credentials, query parameters, or a
fragment. For local development, `http://localhost` and `http://127.0.0.1` are
accepted. Remote HTTP is rejected unless both of these temporary debug options
are set:

```powershell
flutter run --debug `
  --dart-define=SKYMATE_API_BASE_URL=http://skymate-api.runasp.net `
  --dart-define=ALLOW_SKYMATE_HTTP_FOR_TESTING=true
```

When `SKYMATE_API_BASE_URL` is explicitly supplied to a Debug build, it is the
active API origin even if an older origin was saved on the device. Changing the
origin clears the previous SkyMate session before the new origin is used.

The opt-in is limited to Debug builds and the exact `skymate-api.runasp.net`
host. Android cleartext access is allowed only by the debug manifest's
host-specific network security config. Never use a real password, production
account, or sensitive chat content over HTTP; the connection is unencrypted.
Release builds continue to require HTTPS. Remove the debug override after
testing and enable HTTPS on the backend deployment.

Once HTTPS is enabled, verify the HTTPS Swagger URL and protected routes, then
sign in with a test account. Avoid using account deletion, admin writes, or
real user data as smoke tests.
