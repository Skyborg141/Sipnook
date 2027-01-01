import { describe, expect, it } from "vitest";
import { EMPTY_STATS, filterLevels, filterText, levelOf, matchFilters, parseFilters, type Stats } from "@/lib/scales";

const stats = (change: Partial<Stats>): Stats => ({ ...EMPTY_STATS, ...change });

describe("levelOf", () => {
  it("hides a level until three people have answered", () => {
    expect(levelOf({ average: 5, answers: 2 })).toBeNull();
    expect(levelOf({ average: 4.6, answers: 3 })).toBe(5);
  });
});

describe("matchFilters", () => {
  it("treats Wi-Fi as a floor and noise as a ceiling", () => {
    const cafe = stats({ wifi: { average: 4, answers: 4 }, noise: { average: 3, answers: 4 } });
    expect(matchFilters(cafe, { wifi: 4 })).toBe("yes");
    expect(matchFilters(cafe, { wifi: 5 })).toBe("no");
    expect(matchFilters(cafe, { noise: 3 })).toBe("yes");
    expect(matchFilters(cafe, { noise: 2 })).toBe("no");
  });
  it("says unknown when answers are missing, unless another filter already fails", () => {
    const cafe = stats({ noise: { average: 5, answers: 3 } });
    expect(matchFilters(cafe, { wifi: 3 })).toBe("unknown");
    expect(matchFilters(cafe, { wifi: 3, noise: 2 })).toBe("no");
  });
  it("lets everything through with no filters", () => {
    expect(matchFilters(EMPTY_STATS, {})).toBe("yes");
  });
});

describe("filters in the URL", () => {
  it("keeps valid levels and drops the rest", () => {
    expect(parseFilters(new URLSearchParams("wifi=4&outlets=9&noise=5&seating=abc"))).toEqual({ wifi: 4 });
  });
  it("offers only levels that narrow the results", () => {
    expect(filterLevels("outlets")).toEqual([2, 3]);
    expect(filterLevels("noise")).toEqual([2, 3, 4]);
    expect(filterText("noise", 2)).toBe("Quiet or quieter");
  });
});
