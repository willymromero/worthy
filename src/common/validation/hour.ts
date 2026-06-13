import { z } from "zod";

export const hourSchema = z.number().int().min(0).max(23);
