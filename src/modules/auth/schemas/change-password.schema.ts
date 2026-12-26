import { z } from "zod";
import { translate } from "@/i18n/translate";

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, translate("t.currentPasswordRequired")),
    password: z.string().min(8, translate("t.passwordMin")),
    password_confirmation: z.string().min(1, translate("t.passwordConfirm")),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: translate("t.passwordMismatch"),
    path: ["password_confirmation"],
  });

export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;
