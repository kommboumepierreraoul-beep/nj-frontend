"use client";

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_LOCALE,
  readStoredLocale,
  setActiveLocale,
  storeLocale,
  type Locale,
} from "./locale";
import { translate } from "./translate";

export { translate } from "./translate";

interface LocaleContextValue {
  locale: Locale;
  /** Change la langue et recharge : l'app repart proprement dans la nouvelle langue. */
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Premier rendu dans la langue du serveur, puis dans la langue choisie : sinon React
  // signale un écart d'hydratation. `key` remonte tout l'arbre dans la bonne langue.
  const locale = useSyncExternalStore(
    () => () => {},
    readStoredLocale,
    () => DEFAULT_LOCALE,
  );
  setActiveLocale(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    storeLocale(next);
    window.location.reload();
  }, []);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return (
    <LocaleContext.Provider value={value}>
      <Fragment key={locale}>{children}</Fragment>
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

/** Hook équivalent — force la dépendance au contexte pour re-render au changement de langue. */
export function useT(): typeof translate {
  useLocale();
  return translate;
}
