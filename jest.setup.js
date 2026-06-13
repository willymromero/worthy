jest.mock("@/global.css", () => ({}));

jest.mock("expo-crypto", () => {
  const { randomUUID } = require("crypto");

  return {
    randomUUID,
  };
});

jest.mock("expo-localization", () => ({
  getCalendars: jest.fn(() => [{ timeZone: "America/New_York" }]),
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
