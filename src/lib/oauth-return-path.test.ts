import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "./oauth-return-path";
describe("OAuth return boundaries", () => {
  it("preserves the consent authorization and fragment", () => expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc#confirm")).toBe("/.lovable/oauth/consent?authorization_id=abc#confirm"));
  it.each(["//outside.invalid", "/\\outside.invalid", "/\ninvalid", "https://outside.invalid"])("rejects unsafe return %s", path => expect(oauthReturnPath(path)).toBe("/"));
  it("does not decode an already decoded return a second time", () => expect(oauthReturnPath("/%2f%2foutside.invalid")).toBe("/%2f%2foutside.invalid"));
});
