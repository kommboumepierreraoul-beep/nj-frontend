import { translate } from "@/i18n/translate";

export const CONTACT = "contact@njglobaltrade.com";

export const demoRequestUrl = () => `mailto:${CONTACT}?subject=${encodeURIComponent(translate("site.demoSubject"))}`;
