import { z } from "zod";
import { translate } from "@/i18n/translate";

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, translate("t.passwordMin")),
    password_confirmation: z.string().min(1, translate("t.passwordConfirm")),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: translate("t.passwordMismatch"),
    path: ["password_confirmation"],
  });

export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
