import en from "../locales/en.json";
import es from "../locales/es.json";

function collectKeys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return prefix ? [prefix] : [];
  }

  return Object.entries(value).flatMap(([key, nested]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof nested === "object" && nested !== null && !Array.isArray(nested)) {
      return collectKeys(nested, path);
    }
    return [path];
  });
}

describe("locales parity", () => {
  describe("U-1b.4 / AC-1b.3", () => {
    it("en.json and es.json have identical key sets", () => {
      const enKeys = collectKeys(en).sort();
      const esKeys = collectKeys(es).sort();

      expect(esKeys).toEqual(enKeys);
    });
  });
});
