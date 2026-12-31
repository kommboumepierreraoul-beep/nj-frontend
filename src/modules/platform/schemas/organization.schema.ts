import { z } from "zod";
import { isPhone } from "@/lib/phone";

export const organizationSchema = z.object({
  name: z.string().min(1, "t.leNomEstObligatoire").max(255),
  document_prefix: z.string().regex(/^[A-Z0-9]{1,10}$/, "t.1A10LettresMajusculesOuChiffres"),
  default_currency_id: z.string({ message: "t.laDeviseEstRequise" }).uuid({ message: "t.laDeviseEstRequise" }),
  /** `null` : logo retiré ; `undefined` : inchangé. */
  logo: z.custom<File | null>().optional(),
  whatsapp_sender_number: z.string().refine((value) => !value || isPhone(value), "phone.invalid"),
});

export const newOrganizationSchema = organizationSchema.extend({
  owner_name: z.string().min(1, "t.leNomDuProprietaireEstObligatoire").max(255),
  owner_email: z.string().email("Format d'email invalide.").max(255),
});

export const ownerSchema = z.object({
  full_name: newOrganizationSchema.shape.owner_name,
  email: newOrganizationSchema.shape.owner_email,
});

export type OwnerSchema = z.infer<typeof ownerSchema>;
export type NewOrganizationSchema = z.infer<typeof newOrganizationSchema>;
