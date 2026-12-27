import { z } from "zod";

/** Doc/spec_pages_utilisateurs.md § C3 — aucun mot de passe transmis, l'utilisateur définit le sien via le lien d'invitation. */
export const inviteUserSchema = z.object({
  full_name: z.string().min(1, "t.leNomCompletEstObligatoire").max(255),
  email: z.string().min(1, "t.lEmailEstObligatoire").email("Format d'email invalide.").max(255),
  role: z.enum(["PROPRIETAIRE", "GESTIONNAIRE", "LECTURE"]),
});

export type InviteUserSchema = z.infer<typeof inviteUserSchema>;
