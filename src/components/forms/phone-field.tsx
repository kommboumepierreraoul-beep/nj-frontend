"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { translate } from "@/i18n/translate";
import { intlLocale } from "@/lib/format";
import { changeCountry, editPhone, nationalExample, phoneCountries, readPhone, splitPhone, writePhone, type CountryCode, type PhoneParts } from "@/lib/phone";

/** Téléphone en deux champs : pays avec indicatif, puis numéro national. `value` : « +237698555374 », ou vide sans numéro. */
export function PhoneField({
  id,
  value,
  onChange,
  onBlur,
  ref,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  ref?: React.Ref<HTMLInputElement>;
  invalid?: boolean;
}) {
  const [parts, setParts] = useState(() => readPhone(value));
  const [emitted, setEmitted] = useState(value);
  // Valeur changée de l'extérieur (formulaire rouvert) : on la redécoupe.
  if (value !== emitted) {
    setEmitted(value);
    setParts(readPhone(value));
  }

  const caret = useRef<{ input: HTMLInputElement; position: number } | null>(null);
  useLayoutEffect(() => {
    caret.current?.input.setSelectionRange(caret.current.position, caret.current.position);
    caret.current = null;
  });

  const options = useMemo(
    () => phoneCountries(intlLocale()).map(({ code, name, callingCode }) => ({ value: code, label: `${name} ${callingCode}`, icon: <Flag code={code} /> })),
    [],
  );

  function update(next: PhoneParts) {
    const written = writePhone(next);
    setParts(next);
    setEmitted(written);
    onChange(written);
  }

  const example = nationalExample(parts.country);

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Combobox
          aria-label={translate("phone.country")}
          value={parts.country}
          onValueChange={(code) => code && update(changeCountry(parts.national, code as CountryCode))}
          options={options}
          searchPlaceholder={translate("phone.searchCountry")}
          clearable={false}
        />
        <Input
          id={id}
          ref={ref}
          type="tel"
          autoComplete="off"
          value={parts.national}
          placeholder={example}
          aria-invalid={invalid || undefined}
          aria-describedby={`${id}_example`}
          onBlur={onBlur}
          onChange={({ target, nativeEvent }) => {
            const text = target.value;
            const complete = /^\s*(\+|00)/.test(text) && splitPhone(text, parts.country);
            if (complete) return update(complete);
            const edited = editPhone(parts.national, text, target.selectionStart ?? text.length, parts.country, (nativeEvent as InputEvent).inputType === "deleteContentForward");
            caret.current = { input: target, position: edited.caret };
            update({ country: parts.country, national: edited.national });
          }}
          onPaste={(event) => {
            const complete = splitPhone(event.clipboardData.getData("text"), parts.country);
            if (!complete) return;
            event.preventDefault();
            update(complete);
          }}
        />
      </div>
      {example ? (
        <p id={`${id}_example`} className="text-xs text-muted-foreground">
          {translate("phone.example", { x: example })}
        </p>
      ) : null}
    </>
  );
}

/** Décoratif : le nom du pays est toujours écrit à côté. Le bord garde visibles les drapeaux clairs. */
function Flag({ code }: { code: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- petit SVG servi par l'application, rien à optimiser
  return <img src={`/flags/${code}`} alt="" width={21} height={14} loading="lazy" className="h-[14px] w-[21px] shrink-0 rounded-[2px] object-cover ring-1 ring-foreground/20" />;
}
