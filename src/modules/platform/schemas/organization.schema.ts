import { z } from "zod";

export const organizationSchema = z.object({
  name: z.string().min(1, "Le nom est obligatoire.").max(255),
  document_prefix: z.string().regex(/^[A-Z0-9]{1,10}$/, "1 à 10 lettres majuscules ou chiffres."),
  default_currency_id: z.string({ message: "La devise est requise." }).uuid({ message: "La devise est requise." }),
});

export const newOrganizationSchema = organizationSchema.extend({
  owner_name: z.string().min(1, "Le nom du propriétaire est obligatoire.").max(255),
  owner_email: z.string().email("Format d'email invalide.").max(255),
});

export const ownerSchema = z.object({
  full_name: newOrganizationSchema.shape.owner_name,
  email: newOrganizationSchema.shape.owner_email,
});

export type OwnerSchema = z.infer<typeof ownerSchema>;
export type NewOrganizationSchema = z.infer<typeof newOrganizationSchema>;
