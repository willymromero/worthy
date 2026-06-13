import type { ScheduleBlock } from "@/common/db/types";

function isHourInBlock(hour: number, block: ScheduleBlock): boolean {
  const { startHour, endHour } = block;

  if (startHour < endHour) {
    return hour >= startHour && hour < endHour;
  }

  return hour >= startHour || hour < endHour;
}

export function getBlocksForHour(
  weekday: number,
  hour: number,
  blocks: ScheduleBlock[],
): ScheduleBlock[] {
  return blocks.filter(
    (block) => block.weekday === weekday && isHourInBlock(hour, block),
  );
}
