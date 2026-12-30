"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

/** Champ mot de passe, masqué par défaut, avec son propre bouton afficher / masquer. */
const PasswordInput = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">>(({ className, disabled, ...props }, ref) => {
  const [shown, setShown] = React.useState(false);
  const label = translate(shown ? "login.hidePassword" : "login.showPassword");
  const Icon = shown ? EyeOff : Eye;

  return (
    <div className="relative flex items-center">
      <Input ref={ref} type={shown ? "text" : "password"} disabled={disabled} className={cn("pr-12", className)} {...props} />
      <button
        type="button"
        onClick={() => setShown(!shown)}
        disabled={disabled}
        title={label}
        aria-label={label}
        aria-controls={props.id}
        className="absolute right-0.5 flex h-11 w-11 items-center justify-center rounded-lg text-text-tertiary hover:bg-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
      >
        <Icon aria-hidden className="h-[19px] w-[19px]" />
      </button>
    </div>
  );
});
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
