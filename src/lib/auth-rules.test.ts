import { describe, expect, it } from "vitest";
import { shouldEndTabSession, validateAuthForm, validatePasswordReset } from "./auth-rules";

const validSignup = { mode: "up" as const, email: "ahmed@example.com", password: "SkyMate-2026!", fullName: "Ahmed Tarek", confirmPassword: "SkyMate-2026!", acceptedTerms: true };

describe("SkyMate account rules", () => {
  it("rejects an email without a complete domain", () => {
    expect(validateAuthForm({ ...validSignup, email: "ahmed@example" }).email).toBe("Enter a valid email address.");
  });

  it("requires at least 12 characters for a new password", () => {
    expect(validateAuthForm({ ...validSignup, password: "Short-2026", confirmPassword: "Short-2026" }).password).toBe("Use at least 12 characters.");
    expect(validateAuthForm(validSignup).password).toBeUndefined();
  });

  it("requires matching password confirmation", () => {
    expect(validateAuthForm({ ...validSignup, confirmPassword: "Different-2026!" }).confirmPassword).toBe("Passwords do not match.");
  });

  it("requires a full name and accepted terms for signup", () => {
    expect(validateAuthForm({ ...validSignup, fullName: " " }).fullName).toBe("Enter your full name.");
    expect(validateAuthForm({ ...validSignup, acceptedTerms: false }).terms).toBe("Accept the Terms and Privacy Policy to continue.");
  });

  it("allows existing accounts with their current password at login", () => {
    expect(validateAuthForm({ mode: "in", email: "ahmed@example.com", password: "old-pass" })).toEqual({});
  });

  it("applies the same 12-character and confirmation rules to reset", () => {
    expect(validatePasswordReset("SkyMate-2026!", "SkyMate-2026!")).toEqual({});
    expect(validatePasswordReset("SkyMate-2026!", "SkyMate-2026?").confirmPassword).toBe("Passwords do not match.");
  });

  it("ends a tab-only session after the browser tab closes", () => {
    expect(shouldEndTabSession("tab", null)).toBe(true);
    expect(shouldEndTabSession("tab", "active")).toBe(false);
    expect(shouldEndTabSession("persistent", null)).toBe(false);
  });
});
