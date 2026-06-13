jest.mock("expo-crypto", () => {
  const { randomUUID } = require("crypto");

  return {
    randomUUID,
  };
});

jest.mock("expo-localization", () => ({
  getCalendars: () => [{ timeZone: "America/New_York" }],
}));
