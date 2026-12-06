import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requestState = vi.hoisted(() => ({ origin: "https://app.example", cookie: "" }));
const cookieSetter = vi.hoisted(() => vi.fn());
const headerSetter = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://app.example/backend", { headers: { origin: requestState.origin } }),
  getCookie: () => requestState.cookie || undefined,
  setCookie: cookieSetter,
  deleteCookie: vi.fn(),
  setResponseHeader: headerSetter,
}));
import { backendRequest, externalToken, storeExternalToken, verifyBackendRequest } from "./skymate-backend.server";

describe("separate SkyMate backend connection", () => {
  beforeEach(() => { requestState.origin = "https://app.example"; requestState.cookie = ""; vi.clearAllMocks(); });
  afterEach(() => vi.unstubAllGlobals());
  it("requires a same-origin request and marks private responses uncacheable", () => {
    verifyBackendRequest();
    expect(headerSetter).toHaveBeenCalledWith("Cache-Control", "no-store");
    requestState.origin = "https://other.example";
    expect(verifyBackendRequest).toThrow("Request not allowed");
  });
  it("keeps the external session out of browser storage with an HttpOnly secure cookie", () => {
    storeExternalToken("test-external-session", 3600);
    expect(cookieSetter).toHaveBeenCalledWith("skymate_external_session", "test-external-session", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 3600 });
    expect(externalToken).toThrow("Connect your SkyMate backend account first");
    requestState.cookie = "test-external-session";
    expect(externalToken()).toBe("test-external-session");
  });
  it("sends only the explicit external token to the requested issuer", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("[]", { headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetcher);
    expect(await backendRequest("/trips", { token: "test-external-session" })).toEqual([]);
    expect(fetcher).toHaveBeenCalledWith("https://skymate-api.runasp.net/api/v1/trips", expect.objectContaining({ redirect: "manual", headers: { "Content-Type": "application/json", Authorization: "Bearer test-external-session" } }));
  });
  it("never forwards a provider login error body or follows a redirect with credentials", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("sensitive-provider-details", { status: 401 })));
    await expect(backendRequest("/auth/login", { method: "POST", body: { email: "test@example.com", password: "test-only" } })).rejects.toThrow("SkyMate could not sign you in");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ title: "Invalid email or password." }), { status: 401, headers: { "Content-Type": "application/problem+json" } })));
    await expect(backendRequest("/auth/login", { method: "POST", body: { email: "test@example.com", password: "test-only" } })).rejects.toThrow("Invalid email or password.");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 302 })));
    await expect(backendRequest("/auth/login", { method: "POST" })).rejects.toThrow("could not complete");
  });
});
import { routeFor, skyMateAction } from "./skymate-actions";
import { problemMessage } from "./skymate-backend.server";
describe("SkyMate API operations", () => {
  it("maps actions to the documented endpoints", () => {
    expect(routeFor(skyMateAction.parse({ op: "trip", id: 4 }))).toEqual({ path: "/trips/4", method: "GET", auth: true });
    expect(routeFor(skyMateAction.parse({ op: "savePreference", id: 2, type: "Leisure", interest: "Food", pace: "Relaxed" })).method).toBe("PUT");
    expect(routeFor(skyMateAction.parse({ op: "register", firstName: "A", lastName: "B", email: "a@b.co", password: "x", confirmPassword: "x" })).auth).toBe(false);
  });
  it("requires E.164 phone numbers", () => {
    expect(() => skyMateAction.parse({ op: "setPhone", phoneNumber: "01001234567" })).toThrow();
    expect(skyMateAction.parse({ op: "setPhone", phoneNumber: "+201001234567" })).toBeTruthy();
  });
  it("shows validation details but not empty bodies", () => {
    expect(problemMessage({ title: "One or more validation errors occurred.", errors: { Email: ["Email is already registered."] } })).toContain("Email is already registered.");
    expect(problemMessage("x")).toBeNull();
  });
});
