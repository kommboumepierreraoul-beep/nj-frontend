import { z } from "zod";
import { translate } from "@/i18n/translate";

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, translate("t.emailRequired")).email(translate("t.emailInvalid")),
});

export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
