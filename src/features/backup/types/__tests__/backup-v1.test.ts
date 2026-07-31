import { backupV1Schema, parseBackupV1 } from "../backup-v1";

const validBackup = {
  schemaVersion: 1,
  exportedAt: "2026-06-12T18:30:00.000Z",
  appVersion: "1.0.0",
  profile: {
    id: "550e8400-e29b-41d4-a716-446655440000",
    timezone: "America/New_York",
    locale: "en",
    weekStartsOn: 1,
    createdAt: "2026-01-15T10:00:00.000Z",
  },
  schedule: {
    blocks: [
      {
        id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        weekday: 1,
        startHour: 7,
        endHour: 8,
        label: "Workout",
        color: "#4CAF50",
        createdAt: "2026-02-01T08:00:00.000Z",
        updatedAt: "2026-02-01T08:00:00.000Z",
      },
    ],
  },
  days: [
    {
      date: "2026-06-12",
      ratings: [
        {
          id: "c3d4e5f6-a7b8-4012-8def-123456789012",
          hour: 6,
          worth: true,
          timezone: "America/New_York",
          createdAt: "2026-06-12T11:05:00.000Z",
          updatedAt: "2026-06-12T11:05:00.000Z",
        },
      ],
    },
  ],
};

describe("backup-v1 schema", () => {
  describe("U-6.1", () => {
    it("rejects schemaVersion 2", () => {
      const result = backupV1Schema.safeParse({
        ...validBackup,
        schemaVersion: 2,
      });

      expect(result.success).toBe(false);
    });
  });

  describe("U-6.2", () => {
    it("rejects duplicate date/hour/timezone pairs", () => {
      const result = backupV1Schema.safeParse({
        ...validBackup,
        days: [
          {
            date: "2026-06-12",
            ratings: [
              {
                id: "c3d4e5f6-a7b8-9012-cdef-123456789012",
                hour: 6,
                worth: true,
                timezone: "America/New_York",
                createdAt: "2026-06-12T11:05:00.000Z",
                updatedAt: "2026-06-12T11:05:00.000Z",
              },
              {
                id: "d4e5f6a7-b8c9-0123-def0-234567890123",
                hour: 6,
                worth: false,
                timezone: "America/New_York",
                createdAt: "2026-06-12T12:10:00.000Z",
                updatedAt: "2026-06-12T12:10:00.000Z",
              },
            ],
          },
        ],
      });

      expect(result.success).toBe(false);
    });
  });

  describe("U-6.5", () => {
    it("rejects invalid UUID values", () => {
      const result = backupV1Schema.safeParse({
        ...validBackup,
        profile: {
          ...validBackup.profile,
          id: "not-a-uuid",
        },
      });

      expect(result.success).toBe(false);
    });
  });

  it("parses a valid v1 backup", () => {
    expect(parseBackupV1(validBackup).schemaVersion).toBe(1);
  });
});
