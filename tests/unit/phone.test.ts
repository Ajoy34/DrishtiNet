import { describe, expect, it } from "vitest";
import { formatBdMobile, normaliseBdMobile } from "../../src/lib/phone";

describe("normaliseBdMobile", () => {
  it.each([
    ["01712345678", "+8801712345678"],
    ["+8801712345678", "+8801712345678"],
    ["8801712345678", "+8801712345678"],
    ["1712345678", "+8801712345678"],
    ["017-1234 5678", "+8801712345678"],
    ["০১৭১২৩৪৫৬৭৮", "+8801712345678"],
    ["01312345678", "+8801312345678"],
  ])("accepts %s", (input, expected) => {
    expect(normaliseBdMobile(input)).toBe(expected);
  });

  it.each(["", "0171234567", "017123456789", "01212345678", "02123456789", "abc", "+911712345678"])(
    "rejects %s",
    (input) => {
      expect(normaliseBdMobile(input)).toBeNull();
    },
  );
});

describe("formatBdMobile", () => {
  it("formats for display", () => {
    expect(formatBdMobile("+8801712345678")).toBe("01712-345678");
  });
});
