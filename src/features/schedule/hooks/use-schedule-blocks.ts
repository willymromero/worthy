import { useCallback, useEffect, useState } from "react";

import { db } from "@/common/db/client";
import type { ScheduleBlock } from "@/common/db/types";
import type { ScheduleBlockInput } from "@/common/validation/schedule-block";

import {
  createScheduleBlock,
  deleteScheduleBlock,
  getScheduleBlocks,
  updateScheduleBlock,
} from "../api/crud-schedule-block";
import { BLOCK_COLOR_SWATCHES } from "../constants/block-color-presets";

async function loadScheduleBlocks(): Promise<ScheduleBlock[]> {
  return getScheduleBlocks(db);
}

export function useScheduleBlocks() {
  const [blocks, setBlocks] = useState<ScheduleBlock[]>([]);
  const [lastPickedColor, setLastPickedColor] = useState<string>(BLOCK_COLOR_SWATCHES[0]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const nextBlocks = await loadScheduleBlocks();
    setBlocks(nextBlocks);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadScheduleBlocks()
      .then((nextBlocks) => {
        if (!cancelled) {
          setBlocks(nextBlocks);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const createBlock = useCallback(
    async (input: ScheduleBlockInput) => {
      const block = await createScheduleBlock(db, input);
      setLastPickedColor(input.color);
      await refresh();
      return block;
    },
    [refresh],
  );

  const updateBlock = useCallback(
    async (id: string, input: ScheduleBlockInput) => {
      const block = await updateScheduleBlock(db, id, input);
      setLastPickedColor(input.color);
      await refresh();
      return block;
    },
    [refresh],
  );

  const removeBlock = useCallback(
    async (id: string) => {
      await deleteScheduleBlock(db, id);
      await refresh();
    },
    [refresh],
  );

  return {
    blocks,
    isLoading,
    lastPickedColor,
    refresh,
    createBlock,
    updateBlock,
    removeBlock,
  };
}
