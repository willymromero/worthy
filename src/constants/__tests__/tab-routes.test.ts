import { TAB_ROUTES } from "../tab-routes";

describe("tab routes", () => {
  describe("U-2.1", () => {
    it("resolves today and schedule route names", () => {
      expect(TAB_ROUTES.today).toBe("index");
      expect(TAB_ROUTES.schedule).toBe("schedule");
    });
  });
});
