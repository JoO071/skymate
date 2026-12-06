import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "./oauth-return-path";
describe("Sign-in return boundaries", () => {
  it("preserves the path, query and fragment", () => expect(oauthReturnPath("/assistant/12?from=mail#reply")).toBe("/assistant/12?from=mail#reply"));
  it.each(["//outside.invalid", "/\\outside.invalid", "/\ninvalid", "https://outside.invalid"])("rejects unsafe return %s", path => expect(oauthReturnPath(path)).toBe("/"));
  it("does not decode an already decoded return a second time", () => expect(oauthReturnPath("/%2f%2foutside.invalid")).toBe("/%2f%2foutside.invalid"));
});
