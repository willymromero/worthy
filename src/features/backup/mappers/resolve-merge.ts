export type TimestampedEntity = {
  id: string;
  updatedAt: string;
};

export type MergeDecision = "keep" | "replace";

export function resolveMergeEntity(
  existing: TimestampedEntity,
  incoming: TimestampedEntity,
): MergeDecision {
  const existingTime = Date.parse(existing.updatedAt);
  const incomingTime = Date.parse(incoming.updatedAt);

  if (incomingTime > existingTime) {
    return "replace";
  }

  return "keep";
}
