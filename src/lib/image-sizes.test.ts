import { describe, expect, it } from "vitest";
import { sizedImage } from "./image-sizes";
describe("sizedImage", () => {
  it("resizes unsplash", () => expect(sizedImage("https://images.unsplash.com/p?auto=format&fit=crop&w=1200&q=70", 480)).toBe("https://images.unsplash.com/p?auto=format&fit=crop&w=480&q=70"));
  it("resizes wikimedia thumbs", () => expect(sizedImage("https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/A.jpg/1280px-A.jpg?utm_source=x", 480)).toBe("https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/A.jpg/500px-A.jpg"));
});
