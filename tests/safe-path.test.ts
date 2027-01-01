import { expect, it } from "vitest";
import { safePath } from "@/lib/safe-path";

it("only redirects within the site", () => {
  expect(safePath("/cafe/abc?x=1")).toBe("/cafe/abc?x=1");
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "evil", undefined, ["/a"]]) {
    expect(safePath(bad)).toBe("/");
  }
});
