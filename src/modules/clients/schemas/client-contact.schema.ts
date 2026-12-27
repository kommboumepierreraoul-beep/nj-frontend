import { z } from "zod";

export const clientContactSchema = z.object({
  channel_type_id: z.string({ message: "t.leCanalEstRequis" }).uuid({ message: "t.leCanalEstRequis" }),
  value: z.string().min(1, "t.laValeurEstRequise").max(255),
  label: z.string().max(255).optional().or(z.literal("")),
  is_preferred: z.boolean(),
});

export type ClientContactSchema = z.infer<typeof clientContactSchema>;
