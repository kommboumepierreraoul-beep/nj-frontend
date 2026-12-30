import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

/**
 * Section titrée d'un formulaire en modal/panneau (§ 2.3), calquée sur NJ
 * Global Trade Clients.dc.html lignes 684-692 : libellé de section en doré
 * avec filet de séparation, champs à 1/2/3 colonnes via `cols`.
 */
export function FormSection({
  title,
  description,
  cols = 1,
  children,
  className,
}: {
  title?: string;
  description?: string;
  cols?: 1 | 2 | 3;
  children: React.ReactNode;
  className?: string;
}) {
  const gridCols = cols === 3 ? "sm:grid-cols-3" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-1";
  return (
    <section className={cn("flex flex-col gap-3.5", className)}>
      {title ? (
        <div className="flex items-center gap-3">
          <h3 className="whitespace-nowrap text-[11px] font-bold tracking-[0.12em] text-link uppercase">{title}</h3>
          <div className="h-px flex-1 bg-border" />
        </div>
      ) : null}
      {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      <div className={cn("grid grid-cols-1 gap-4", gridCols)}>{children}</div>
    </section>
  );
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  span,
  children,
}: {
  label: string;
  htmlFor?: string;
  /** Clé de traduction (schémas) ou texte déjà traduit (API). */
  error?: string;
  /** Précision affichée sous le champ. */
  hint?: string;
  required?: boolean;
  span?: 1 | 2 | 3;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", span === 2 && "sm:col-span-2", span === 3 && "sm:col-span-3")}>
      <label htmlFor={htmlFor} className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
        {label}
        {required ? <span className="text-destructive"> *</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-text-tertiary">{hint}</p> : null}
      {error ? <p role="alert" className="text-xs text-destructive">{translate(error)}</p> : null}
    </div>
  );
}
