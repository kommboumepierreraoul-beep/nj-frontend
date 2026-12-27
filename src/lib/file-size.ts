import { toast } from "sonner";
import { translate } from "@/i18n/translate";

/** Prévient et refuse un fichier au-delà de la limite de l'API. */
export function isFileTooLarge(file: File, maxMegabytes: number): boolean {
  if (file.size <= maxMegabytes * 1024 * 1024) return false;
  toast.error(translate("attachment.tooLarge", { x: file.name, max: maxMegabytes }));
  return true;
}
