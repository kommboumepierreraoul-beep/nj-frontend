import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "./api-error";

/** Place sous chaque champ l'erreur 422 qui le concerne ; `prefix` : emplacement de l'objet envoyé dans le formulaire. */
export function applyApiErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, prefix = "") {
  if (!(error instanceof ApiError)) return;
  for (const field of Object.keys(error.errors ?? {})) {
    setError(`${prefix}${field}` as Path<T>, { type: "server", message: error.fieldError(field) });
  }
}
