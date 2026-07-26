import {
  getDayscapeArcPosition,
  getDayscapeState,
} from "../get-dayscape-state";

describe("getDayscapeArcPosition", () => {
  it("places the peak at the center of the arc", () => {
    const peak = getDayscapeArcPosition(0.5);
    const left = getDayscapeArcPosition(0);
    const right = getDayscapeArcPosition(1);

    expect(peak.y).toBeLessThan(left.y);
    expect(peak.y).toBeLessThan(right.y);
    expect(left.x).toBeLessThan(peak.x);
    expect(peak.x).toBeLessThan(right.x);
  });
});

describe("getDayscapeState", () => {
  it("shows the sun at noon and hides the moon", () => {
    const state = getDayscapeState(12);

    expect(state.sun.opacity).toBe(1);
    expect(state.moon.opacity).toBe(0);
    expect(state.showStars).toBe(false);
  });

  it("shows the moon at midnight and hides the sun", () => {
    const state = getDayscapeState(0);

    expect(state.moon.opacity).toBe(1);
    expect(state.sun.opacity).toBe(0);
    expect(state.showStars).toBe(true);
  });

  it("uses the same arc for sun and moon at mirrored day/night times", () => {
    const noon = getDayscapeState(12);
    const midnight = getDayscapeState(0);

    expect(noon.sun.position.x).toBeCloseTo(midnight.moon.position.x, 5);
    expect(noon.sun.position.y).toBeCloseTo(midnight.moon.position.y, 5);
  });

  it("cross-fades sun and moon around dusk", () => {
    const state = getDayscapeState(18.5);

    expect(state.sun.opacity).toBeGreaterThan(0);
    expect(state.moon.opacity).toBeGreaterThan(0);
  });

  it("derives vivid mountain colors lightly tinted by the sky", () => {
    const state = getDayscapeState(12);
    const { mountains } = state;

    expect(mountains.snowHighlight).not.toEqual(mountains.front);
    expect(mountains.back).not.toEqual(mountains.front);
  });
});
