"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

export type HeaderAction = { label: string; icon: LucideIcon } & ({ onClick: () => void; href?: undefined } | { href: string; onClick?: undefined });

/** Actions d'une fiche : toutes visibles sur grand écran ; sur téléphone, la principale et un menu pour les autres. */
export function HeaderActions({ primary, others }: { primary?: HeaderAction; others: HeaderAction[] }) {
  const router = useRouter();

  return (
    <>
      {others.map((action) => (
        <ActionButton key={action.label} action={action} variant="outline" className="max-sm:hidden" />
      ))}
      {primary ? <ActionButton action={primary} className="max-sm:flex-1" /> : null}
      {others.length ? (
        // Non modal : une action ouvre souvent une fenêtre, que le menu ne doit pas bloquer en se fermant.
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size={primary ? "icon" : "default"} aria-label={translate("action.more")} className={cn("sm:hidden", primary ? "h-[42px] w-[42px] shrink-0 rounded-[10px]" : "flex-1")}>
              <MoreHorizontal className="h-4 w-4" />
              {primary ? null : translate("action.more")}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[220px]">
            {others.map(({ label, icon: Icon, onClick, href }) => (
              <DropdownMenuItem key={label} className="min-h-11 gap-2.5" onSelect={() => (href === undefined ? onClick() : router.push(href))}>
                <Icon className="h-4 w-4" />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </>
  );
}

function ActionButton({ action: { label, icon: Icon, onClick, href }, ...props }: { action: HeaderAction; variant?: "outline"; className: string }) {
  const content = (
    <>
      <Icon className="h-4 w-4" />
      {label}
    </>
  );
  return href === undefined ? (
    <Button {...props} onClick={onClick}>
      {content}
    </Button>
  ) : (
    <Button {...props} asChild>
      <Link href={href}>{content}</Link>
    </Button>
  );
}
