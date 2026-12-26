import { z } from "zod";
import { translate } from "@/i18n/translate";

export const loginSchema = z.object({
  email: z.string().min(1, translate("t.emailRequired")).email(translate("t.emailInvalid")),
  password: z.string().min(1, translate("t.passwordRequired")),
});

export type LoginSchema = z.infer<typeof loginSchema>;
